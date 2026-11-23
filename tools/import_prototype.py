"""Extract story text from the supplied prototype; no prototype JS is executed."""
import re,json,pathlib
root=pathlib.Path(__file__).resolve().parents[1]
html=(root/'source-assets/reference/mentalist_cinematic_episode01.html').read_text(encoding='utf-8')
old=(root/'src/data/case.ts').read_text(encoding='utf-8')
def shots(section):
    out=[]
    for who,text,place in re.findall(r"L\('([^']*)','([^']*)','([^']*)'",section):
        out.append(dict(place='exterior' if place=='garden' else place,speaker=who,text=text))
    return out
story=html.split('function story(){return [',1)[1].split('];}',1)[0]
opening=shots(story.split("F('서재를 둘러본다.")[0])
reports=shots(story.split("L('리스본','잠깐, 법의관 왔어요.'",1)[1].split("C('첫 면담 순서",1)[0])
additional=shots(story.split("L('나레이션','오후 세 시.",1)[1].split("C('어떤 방식",1)[0])
confrontation=[dict(place='study',speaker=w,text=t) for w,t in re.findall(r"L\('([^']*)','([^']*)'",html.split('const lead=',1)[1].split("{kind:'end',success:true}",1)[0])]
facts=[('clock','시계|11시|열한|시간|태엽','선반 위 시계는 11시 17분에 멈춰 있다. 유리는 깨지지 않았다.'),('glass','창문|유리|파편|테라스|커튼','테라스 쪽 창문이 깨져 있다. 바깥쪽 바닥에도 유리가 흩어져 있다.'),('shelf','책장|장식|황동|문진','책장 양쪽 끝에는 장식물을 놓던 흔적이 있지만, 한쪽에만 황동 장식물이 놓여 있다.'),('cups','컵|잔|차|커피','책상에는 찻잔 두 개가 있다. 하나는 거의 비었고, 다른 하나는 손대지 않은 듯하다.'),('body','시신|시체|사망|상처|몸|피해자','남자는 책상 옆에 쓰러져 있다. 머리 쪽에 외상이 보인다. 감식반이 자세와 상처를 기록하고 있다.'),('papers','서랍|서류|장부|문서|종이','책상 서랍이 열린 채 종이가 흩어져 있다. 서류 뭉치 하나가 빠진 듯한 먼지 자국이 남아 있다.')]
j=lambda x:json.dumps(x,ensure_ascii=False)
out="export type Place='office'|'exterior'|'study'|'interview';\nexport interface Shot{place:Place;speaker:string;text:string;zoom?:number;}\n"
for key,data in [('opening',opening),('reports',reports),('additional',additional),('confrontation',confrontation)]:out+=f'export const {key}:Shot[]={j(data)};\n'
out+="export const truth={culprit:'마커스',method:'황동 장식물',motive:'회계 비리',time:'22:00–22:45'} as const;\n"
out+='export const facts=['+','.join('{id:'+j(i)+',pattern:/'+p+'/,text:'+j(t)+'}' for i,p,t in facts)+'];\n'
out+="export type Suspect='laura'|'sara'|'marcus';\nexport const suspects:Suspect[]=['laura','sara','marcus'];\nexport const names={laura:'로라 웨스트',sara:'세라 벨',marcus:'마커스 리드'};\n"
out+="export type Topic='alibi'|'clock'|'money'|'relationship'|'glass';\nexport const topics:{id:Topic;pattern:RegExp}[]=[{id:'clock',pattern:/시계|열한|11시/},{id:'glass',pattern:/창문|유리|침입/},{id:'money',pattern:/장부|회사|돈|회계|문자|빚|서류|감사/},{id:'alibi',pattern:/어디|언제|시간|어제|밤|알리바이|미팅|행사|퇴근|떠|몇 시/},{id:'relationship',pattern:/관계|남편|이혼|초대|에런|왜|비밀|피해자|동업/}];\n"
out+="export const replies:Record<Suspect,Record<Topic,[string,string]>>="
replies={
'laura':{'alibi':['어젯밤엔 자선행사에 있었어요. 사진도 있고요. 열한 시가 넘어서 끝났어요.','행사 사진과 참석자들에게 확인해 보세요. 저택에는 없었어요.'],'clock':['어젯밤엔 집에 없었어요. 시계는 못 봤어요.','멈춘 시간은 모르겠어요.'],'glass':['경찰에게 창문 이야기를 들었어요.','직접 본 건 오늘 아침이에요.'],'money':['이혼하면 재산도 정리할 생각이었어요.','돈 때문에 다퉜지만 남편을 죽이지 않았어요.'],'relationship':['이혼할 생각이었던 건 맞아요. 하지만 그걸로 제가 남편을 죽였다는 건가요?','우리는 사이가 좋지 않았어요. 그건 숨길 생각 없어요.']},
'sara':{'alibi':['아홉 시 이십 분쯤 나왔어요. 주유소에도 들렀고요. 영수증이 있어요.','영수증을 제출했어요. 그 뒤에는 집에 갔어요.'],'clock':['퇴근할 때는 시계를 자세히 보지 않았어요.','그 뒤 서재에서 무슨 일이 있었는지는 몰라요.'],'glass':['퇴근할 때 창문 깨지는 소리는 못 들었어요.','저는 아홉 시 이십 분에 나왔어요.'],'money':['돈을 빌린 건 사실이에요. 그분은 제가 갚을 거라고 믿어 주셨어요.','숨긴 건 빚이에요. 장부를 가져가지는 않았어요.'],'relationship':['사장님은 늦게까지 일하셨어요. 어젯밤에도 누군가 기다리는 것 같았고요.','누구인지는 말하지 않으셨어요.']},
'marcus':{'alibi':['그 시간엔 시내에 있었습니다. 저택에 간 적 없어요. 몇 번을 말해야 합니까?','자재업체 미팅이 있었습니다. 담당자에게 물어보세요.'],'clock':['시계가 멈췄잖습니까. 그때 죽었겠죠. 제가 그걸 어떻게 압니까?','시계에 관해서는 더 할 말 없습니다.'],'glass':['창문이 깨졌다면 누군가 침입한 거겠죠. 경찰이 그 정도도 모르나요?','경찰이 알아볼 일 아닙니까?'],'money':['에런은 늘 과민했어요. 장부 문제는 오해입니다. 변호사에게 물어보세요.','회계 문제로 의견 차이가 있었을 뿐입니다.'],'relationship':['에런과 사업을 했을 뿐입니다.','사람이 죽었다고 다 저를 의심할 필요는 없잖아요.']}}
out+=j(replies)+';\n'
(root/'src/data/case.ts').write_text(out,encoding='utf-8')
print('Imported',len(opening),'opening shots;',len(reports),'reports;',len(additional),'additional reports')
