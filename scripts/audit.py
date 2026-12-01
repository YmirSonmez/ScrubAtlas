"""Network audits report signals for editorial review."""
import argparse
import hashlib
import json
import re
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
from urllib.parse import quote

from discover import ROOT, DATA, Client, flag, write

def urls():
    found = {item['url'] for item in json.loads((DATA/'sources.json').read_text())}
    for path in (ROOT/'content').rglob('*.md*'):
        body=path.read_text()
        frontmatter=body.split('---',2)
        try:
            metadata=json.loads(frontmatter[1])
        except (IndexError, ValueError):
            found.update(re.findall(r'^\s*(?:-\s*)?url:\s*["\']?(https://[^\s"\']+)',body,re.MULTILINE))
            continue
        found.update(source['url'] for source in metadata.get('sources',[]))
        for image in metadata.get('images',[]):
            if image.get('asset'):
                if not (ROOT/'public'/image['asset'].lstrip('/')).is_file():
                    raise ValueError('Missing project illustration: '+image['asset'])
            else:
                found.add(image['url'])
    notes=DATA/'research-notes.json'
    if notes.exists():
        found.update(note['url'] for note in json.loads(notes.read_text()))
    return sorted(found)

def check(url):
    try:
        with urlopen(Request(url, headers={'User-Agent':'ScrubAtlas-LinkAudit/1.0'}),timeout=12) as response:
            sample=response.read(262144)
            return {'url':url,'status':response.status,'finalUrl':response.url,
                'etag':response.headers.get('ETag'),'modified':response.headers.get('Last-Modified'),
                'sampleSha256':hashlib.sha256(sample).hexdigest()}
    except HTTPError as error:
        return {'url':url,'status':error.code}
    except (URLError, TimeoutError) as error:
        return {'url':url,'error':type(error).__name__}

def retractions():
    client=Client(1)
    works=json.loads((DATA/'research.json').read_text())
    report=[]
    failures=0
    for item in [row for row in works if row['doi']][:50]:
        doi=item['doi']
        try:
            entry=client.get('https://api.crossref.org/works/'+quote(doi,safe='/'),{})['message']
            signals=[relation.get('type','') for relation in entry.get('update-to',[])]
            signals.extend(entry.get('relation',{}).keys())
            for relation in entry.get('updated-by',[]):
                signals.append(relation.get('type',''))
            indicator=flag(' '.join(signals))
            if indicator or item['flags']:
                report.append({'doi':doi,'recordSignal':item['flags'],'crossrefSignal':indicator,'relations':signals})
        except (HTTPError, URLError, TimeoutError,KeyError,ValueError) as error:
            failures+=1
            report.append({'doi':doi,'error':type(error).__name__})
    return {'records':report,'failures':failures}

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('task',choices=['links','updates','retractions'])
    parser.add_argument('--output',type=Path)
    parser.add_argument('--baseline',type=Path)
    args=parser.parse_args()
    if args.task=='retractions':
        report=retractions()
    else:
        with ThreadPoolExecutor(max_workers=4) as pool:
            report=list(pool.map(check,urls()))
        if args.task=='updates' and args.baseline:
            old={row['url']:row for row in json.loads(args.baseline.read_text())}
            for row in report:
                prior=old.get(row['url'])
                if prior and 'sampleSha256' in row and 'sampleSha256' in prior:
                    row['changed']=any(row.get(k)!=prior.get(k) for k in ('finalUrl','etag','modified','sampleSha256'))
    if args.output:
        write(args.output,report)
    else:
        print(json.dumps(report,ensure_ascii=False,indent=2))
    if args.task=='links' and any(row.get('status') in {404,410} for row in report):
        raise SystemExit(1)

if __name__=='__main__':
    main()
