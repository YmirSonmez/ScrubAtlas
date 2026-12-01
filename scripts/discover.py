"""Bounded bibliographic discovery. Full text is never copied."""
import argparse
import hashlib
import json
import os
import re
import time
from dataclasses import dataclass, asdict
from datetime import date
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode, quote
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'data'

@dataclass
class Work:
    title: str
    source: str
    topic: str
    year: str = ''
    doi: str = ''
    pmid: str = ''
    pmcid: str = ''
    url: str = ''
    kind: str = ''
    access: str = 'unknown'
    license: str = ''
    flags: str = ''
    status: str = 'Imported'
    fullTextRead: bool = False

class Client:
    def __init__(self, interval):
        self.interval = interval
        self.last = 0

    def get(self, endpoint, params):
        url = endpoint + '?' + urlencode(params)
        key = hashlib.sha256(url.encode()).hexdigest()
        cache = ROOT / '.cache' / (key + '.json')
        if cache.exists() and time.time() - cache.stat().st_mtime < 21600:
            return json.loads(cache.read_text())
        for attempt in range(3):
            time.sleep(max(0, self.interval - (time.monotonic() - self.last)))
            self.last = time.monotonic()
            try:
                request = Request(url, headers={'User-Agent': 'ScrubAtlas-Research/1.0','Accept':'application/json'})
                with urlopen(request, timeout=15) as response:
                    result = json.load(response)
                cache.parent.mkdir(exist_ok=True)
                cache.write_text(json.dumps(result))
                return result
            except (URLError, TimeoutError) as error:
                transient = not isinstance(error, HTTPError) or error.code in {429, 500, 502, 503, 504}
                if not transient or attempt == 2:
                    raise
                wait = error.headers.get('Retry-After', '') if isinstance(error, HTTPError) else ''
                time.sleep(max(2 ** attempt, min(120, int(wait)) if wait.isdigit() else 0))

class Adapter:
    def __init__(self, client):
        self.client = client

    def find(self, topic, limit, doi=''):
        raise NotImplementedError

class EuropePMC(Adapter):
    def find(self, topic, limit, doi=''):
        endpoint = 'https://www.ebi.ac.uk/europepmc/webservices/rest/search'
        data = self.client.get(endpoint, {'query': '"' + topic + '"','resultType':'core','format':'json','pageSize':limit,'sort':'FIRST_PDATE_D desc'})
        for item in data['resultList']['result']:
            source = item.get('source')
            if source not in {'MED','PMC','PPR'}:
                continue
            kind = ', '.join(item.get('pubTypeList', {}).get('pubType', []))
            yield Work(item['title'], 'europe-pmc', topic, str(item.get('pubYear','')), item.get('doi',''),
                item.get('pmid',''), item.get('pmcid',''), f"https://europepmc.org/article/{source}/{item['id']}",
                kind,'open' if item.get('isOpenAccess') == 'Y' else 'unknown',item.get('license','') or '',flag(kind))

class PubMed(Adapter):
    def find(self, topic, limit, doi=''):
        base = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/'
        common = {'db':'pubmed','retmode':'json','tool':'scrubatlas'}
        if os.getenv('NCBI_API_KEY'):
            common['api_key'] = os.environ['NCBI_API_KEY']
        if os.getenv('NCBI_EMAIL'):
            common['email'] = os.environ['NCBI_EMAIL']
        ids = self.client.get(base+'esearch.fcgi', dict(common,term='"'+topic+'"',retmax=limit,sort='pub date'))['esearchresult']['idlist']
        if not ids:
            return
        summary = self.client.get(base+'esummary.fcgi',dict(common,id=','.join(ids)))['result']
        for uid in ids:
            item = summary[uid]
            aliases = {entry['idtype']:entry['value'] for entry in item['articleids']}
            kind = ', '.join(item['pubtype'])
            yield Work(item['title'],'pubmed',topic,item['pubdate'][:4],aliases.get('doi',''),uid,
                aliases.get('pmc',''),f'https://pubmed.ncbi.nlm.nih.gov/{uid}/',kind,flags=flag(kind))

class Crossref(Adapter):
    def find(self, topic, limit, doi=''):
        params = {'query.bibliographic':topic,'rows':limit,'filter':'type:journal-article'}
        if os.getenv('CROSSREF_EMAIL'):
            params['mailto'] = os.environ['CROSSREF_EMAIL']
        data = self.client.get('https://api.crossref.org/works',params)
        for item in data['message']['items']:
            titles = item.get('title', [])
            if titles:
                dates = item.get('published', {}).get('date-parts', [['']])
                updates = ' '.join(str(entry.get('type','')) for entry in item.get('update-to', []))
                licenses = item.get('license', [])
                yield Work(titles[0], 'crossref', topic, str(dates[0][0]), item['DOI'], url=item['URL'],
                    kind=item.get('type',''), license=licenses[0].get('URL','') if licenses else '', flags=flag(updates))

class OpenAlex(Adapter):
    def find(self, topic, limit, doi=''):
        params = {'search':topic,'per-page':limit}
        if os.getenv('OPENALEX_API_KEY'):
            params['api_key'] = os.environ['OPENALEX_API_KEY']
        else:
            raise ValueError('OPENALEX_API_KEY')
        for item in self.client.get('https://api.openalex.org/works',params)['results']:
            if item.get('display_name'):
                yield Work(item['display_name'],'openalex',topic,str(item.get('publication_year') or ''),
                    item.get('doi') or '',url=item['id'],kind=item.get('type',''),
                    access='open' if item.get('open_access',{}).get('is_oa') else 'unknown',
                    flags='retraction' if item.get('is_retracted') else '')

class Unpaywall(Adapter):
    def find(self, topic, limit, doi=''):
        if not doi or not os.getenv('UNPAYWALL_EMAIL'):
            raise ValueError('DOI / UNPAYWALL_EMAIL')
        item = self.client.get('https://api.unpaywall.org/v2/'+quote(doi, safe='/'),{'email':os.environ['UNPAYWALL_EMAIL']})
        location = item.get('best_oa_location') or {}
        yield Work(item['title'],'unpaywall',topic,str(item.get('year') or ''),doi,
            url='https://doi.org/'+doi,access='open' if item.get('is_oa') else 'unknown',license=location.get('license') or '')

def flag(value):
    if re.search('retract|withdraw|expression of concern',value,re.I):
        return 'retraction-or-concern'
    if re.search('correction|erratum|corrected',value,re.I):
        return 'correction'
    return ''

def normalize(doi):
    return re.sub(r'^(https?://(dx\.)?doi\.org/|doi:\s*)','',doi.lower().strip())

def identifiers(work):
    return {prefix+value.lower() for prefix,value in [('doi:',work.doi),('pmid:',work.pmid),
        ('pmcid:',work.pmcid),('url:',work.url.rstrip('/'))] if value}

def merge(records):
    groups = []
    for work in records:
        work.doi = normalize(work.doi)
        keys = identifiers(work)
        matches = [(index, current) for index,current in enumerate(groups) if keys & identifiers(current)]
        if not matches:
            groups.append(work)
            continue
        index, primary = matches[0]
        for _, item in matches[1:] + [(index,work)]:
            for field in ['doi','pmid','pmcid','kind','license','year']:
                if not getattr(primary,field):
                    setattr(primary,field,getattr(item,field))
            if item.access == 'open':
                primary.access = 'open'
            primary.flags = ','.join(sorted(set(filter(None,primary.flags.split(',') + item.flags.split(',')))))
        for duplicate_index,_ in reversed(matches[1:]):
            groups.pop(duplicate_index)
    return groups

ADAPTERS = {'pubmed':PubMed,'europe-pmc':EuropePMC,'crossref':Crossref,'openalex':OpenAlex,'unpaywall':Unpaywall}

def write(path, data):
    temp = path.with_suffix('.tmp')
    temp.write_text(json.dumps(data, ensure_ascii=False, indent=2)+'\n')
    temp.replace(path)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--source', nargs='+', choices=ADAPTERS, default=['pubmed','europe-pmc'])
    parser.add_argument('--topics', type=int, choices=range(1,26), default=4)
    parser.add_argument('--limit', type=int, choices=range(1,21), default=4)
    parser.add_argument('--doi', default='')
    parser.add_argument('--output', type=Path, default=DATA/'research.json')
    args = parser.parse_args()
    registry = json.loads((DATA/'sources.json').read_text())
    topics = json.loads((DATA/'topics.json').read_text())
    offset = (date.today().toordinal()*args.topics) % len(topics)
    selected = (topics + topics)[offset:offset+args.topics]
    records = []
    successes = 0
    for source in args.source:
        policy = next(row for row in registry if row['id'] == source)
        if not policy['active']:
            continue
        client = Client(1 / policy['ratePerSecond'])
        count = 0
        complete = True
        for topic in selected if source != 'unpaywall' else ['DOI']:
            try:
                records.extend(ADAPTERS[source](client).find(topic, args.limit, normalize(args.doi)))
                count += 1
            except (ValueError, KeyError, URLError, TimeoutError) as error:
                complete = False
                print(f'{source}: {type(error).__name__} ({getattr(error,"code","")})')
        if count:
            successes += 1
        if complete:
            policy['lastSuccess'] = date.today().isoformat()
    if not successes:
        raise SystemExit('No source returned a successful response.')
    previous = json.loads(args.output.read_text()) if args.output.exists() else []
    combined = merge(records + [Work(**item) for item in previous])
    notes_path = DATA / 'research-notes.json'
    pinned = {note['doi'] for note in json.loads(notes_path.read_text())} if args.output == DATA/'research.json' and notes_path.exists() else set()
    combined.sort(key=lambda item: item.doi not in pinned)
    write(args.output, [asdict(item) for item in combined][:1500])
    if args.output == DATA/'research.json':
        write(DATA/'sources.json', registry)
    print(f'{len(records)} responses; {len(combined)} unique records.')

if __name__ == '__main__':
    main()
