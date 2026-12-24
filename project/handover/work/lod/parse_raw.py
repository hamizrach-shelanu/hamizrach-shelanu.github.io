import json,sys,re
f=sys.argv[1];j=json.load(open(f));sk=[k for k in j['data'] if j['data'][k] and 'properties' in j['data'][k]][0]
ps=j['data'][sk]['properties']
def g(o,*ks):
    for k in ks:
        if o is None: return None
        o=o[k] if isinstance(o,dict) and k in o else (o[k] if isinstance(o,list) and isinstance(k,int) and len(o)>k else None)
    return o
for p in ps:
    c=p.get('content') or {}
    info=g(c,'informationSummary') or {}
    nm=info.get('defaultName') or info.get('localeName')
    geo=g(info,'geoInfo') or {}
    rv=g(c,'reviews','cumulative') or {}
    pr=g(p,'pricing','offers',0,'roomOffers',0,'room','pricing',0,'price','perRoomPerNight','inclusive','display')
    rn=g(p,'pricing','offers',0,'roomOffers',0,'room','roomName') if False else None
    area=g(info,'address','area','name')
    print(p.get('propertyId'),'|',nm,'|',rv.get('score'),rv.get('reviewCount'),'|',geo.get('latitude'),geo.get('longitude'),'|',area,'|',pr)
