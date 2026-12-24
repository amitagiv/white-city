#!/usr/bin/env python3
# writes tools/scale/real_sizes.json: the real-life size of every kind of object in the game (metres), with where each number comes from.
# Row: key measured by tests/scale.js, axis (x width, y height, z depth), smallest and largest real size, source. ok=1: the number was read in the named source;
# ok=0: common practice / typical product size, NOT confirmed in a document (the source says so).
import json,os
S={
'ncd':['NCD-RisC mean adult height, Israel: men 176.0, women 162.2 cm (geofactbook.com/countries/israel/average-height)',1],
'user':["Amit's brief: the player is 1.76 m; palms 11-18 m, cypresses 7-12 m, Karaso 9-10 m, ceilings 2.7-2.8 m, front door 1.0 x 2.1 m, sedan eye 1.15 m",1],
'en840':['EN 840 wheelie bins: 240 l = 1060 x 570 x 720 mm (wealden.gov.uk bin sizes)',1],
'citaro':['Mercedes-Benz Citaro facts sheet: 12.135 x 2.55 m, Citaro U 3.095 m high (mercedes-benz-bus.com)',1],
'signal':['Swarco CIWAY / CILANE 3 x 200 mm signal head: 280 x 840-915 x 158 mm (swarco.com)',1],
'cat':['House cat: 23-25 cm at the shoulder, body 46 cm, tail 30 cm (Wikipedia, Cat)',1],
'access':['Access Israel parking guide 2025: car bay 2.5 x 5.0 m (aisrael.org)',1],
'sofa':['Sofas 76-91 cm high, 178-244 cm long (bassettfurniture.com standard dimensions)',1],
'table':['Dining tables 71-76 cm high (bassettfurniture.com standard dimensions)',1],
'coffee':['Coffee tables 41-46 cm high (bassettfurniture.com; low modern ones from 35 cm)',1],
'counter':['Counter height 34-36 in = 86-91 cm, with worktop up to 95 cm',1],
'ifab':['IFAB Laws of the Game, law 1: goal 7.32 x 2.44 m inside, posts up to 12 cm (from memory, page not opened)',0],
'fiba':['FIBA rules: ring at 3.05 m, backboard 1.80 x 1.05 m with its lower edge at 2.90 m (from memory, page not opened)',0],
'itf':['ITF rules: posts 12.80 m apart, net 1.07 m high at the posts (from memory, page not opened)',0],
'play':['Typical public playground equipment (EN 1176 class products), not confirmed in one document',0],
'maker':['Typical published size of this class of car (manufacturers list length / width without mirrors / height)',0],
'prod':['Typical size of this product, not confirmed in one document',0],
'build':['Common Israeli building practice, not confirmed: the regulations page is not reachable from the build machine',0],
'street':['Common street practice, not confirmed in a standard',0],
'plant':['Typical grown size of the species in towns, not confirmed in one document',0],
'body':['Body proportions of adults (hand about 0.108, eye height about 0.936 of the stature), common anthropometry tables',0]}
R=[]
def r(k,he,ax,lo,hi,src): R.append(dict(k=k,he=he,ax=ax,min=lo,max=hi,src=S[src][0],ok=S[src][1]))
# people
r('person.player','השחקן (יחף)','y',1.74,1.78,'user');r('person.men','גברים, ממוצע (יחפים)','y',1.71,1.81,'ncd');r('person.women','נשים, ממוצע (יחפות)','y',1.58,1.67,'ncd')
r('person.hand','כף יד של גבר','y',.175,.205,'body');r('person.eye','גובה עיניים / גובה','y',.925,.947,'body')
r('person.head','רוחב ראש של גבר','x',.145,.175,'body')
# cars: L, W, H
for k,he,L,W,H in(('il_city','רכב עירוני',(3.5,3.75),(1.58,1.72),(1.45,1.55)),('il_hatch',"האצ'בק",(4.0,4.4),(1.75,1.9),(1.42,1.5)),('il_ev','סדאן חשמלית',(4.65,4.8),(1.83,1.96),(1.42,1.5)),('il_sedan','סדאן',(4.55,4.8),(1.78,1.9),(1.41,1.48)),
  ('il_suv','קרוסאובר',(4.3,4.6),(1.8,1.95),(1.6,1.72)),('il_van','רכב מסחרי קטן',(4.3,4.6),(1.8,1.95),(1.8,1.9)),('il_pickup','טנדר',(5.2,5.4),(1.8,2.0),(1.75,1.87)),('sedan','סדאן ישנה',(4.25,4.7),(1.7,1.9),(1.4,1.55)),
  ('van','שירות',(4.9,5.6),(1.9,2.05),(1.95,2.7)),('suv',"ג'יפון",(4.3,4.7),(1.8,1.95),(1.6,1.75)),('mini','מיני',(3.4,3.75),(1.55,1.75),(1.4,1.52))):
    for a,v in zip('zxy',(L,W,H)):r('car.'+k,he,a,v[0],v[1],'maker')
for a,v in(('z',(11.9,12.2)),('x',(2.5,2.55)),('y',(3.0,3.32))):r('car.bus','אוטובוס',a,*v,'citaro')
for a,v in(('z',(6.0,8.5)),('x',(2.2,2.55)),('y',(2.6,3.6))):r('car.truck','משאית',a,*v,'maker')
r('car.sport_h','מכוניות ספורט, חציון גובה','y',1.1,1.35,'maker')
r('car.eye','גובה עיניים של נהג בסדאן','y',1.1,1.21,'user')
# street
for a,v in(('x',.57),('y',1.06),('z',.72)):r('prop.bin_240','פח ירוק 240 ליטר',a,v,v,'en840');r('prop.bin_walk','פח ירוק (מסלול ההליכה)',a,v,v,'en840')
r('prop.trash_bag','שקית זבל','y',.45,.7,'prod');r('prop.recycling_point','פינת מיחזור','y',1.4,1.85,'prod')
r('prop.bench_green','ספסל רחוב','x',1.5,2.0,'street');r('prop.bench_wood','ספסל עץ','x',1.5,2.0,'street');r('prop.bench_wood','ספסל עץ','y',.75,.95,'street')
# v158 playgrounds and courts
r('prop.swing_frame','מסגרת נדנדות','y',2.1,2.7,'play');r('prop.play_tower0','מתקן משחקים קטן: גובה עם הגג','y',2.8,3.8,'play');r('prop.play_big0','מתקן משחקים גדול: גובה עם הגג','y',3.4,4.8,'play');r('prop.seesaw','עלה-ורד: אורך','x',2.4,4.0,'play')
r('prop.spring_rider0','קפיץ רכיבה','y',.7,1.05,'play');r('prop.carousel','קרוסלה: קוטר','x',1.5,2.4,'play');r('prop.drink_fountain','ברזייה','y',.8,1.15,'play')
r('prop.goal_big','שער כדורגל: רוחב','x',7.32,7.56,'ifab');r('prop.goal_big','שער כדורגל: גובה','y',2.44,2.58,'ifab');r('prop.bball_hoop','סל: קצה הלוח','y',3.93,4.0,'fiba');r('prop.tennis_net','רשת טניס','x',12.8,12.95,'itf');r('prop.tennis_net','רשת טניס','y',1.07,1.4,'itf')
r('bus.roof','תחנת אוטובוס: גובה הגג','y',2.4,2.8,'street');r('bus.len','תחנת אוטובוס: אורך הגג','x',3.8,4.6,'street');r('bus.pole','עמוד תחנה','y',2.7,3.2,'street');r('bus.seat','ספסל בתחנה','y',.43,.5,'street')
r('prop.lamp_modern','פנס רחוב מודרני','y',6,8,'street');r('prop.lamp_green','פנס ירוק','y',4,6.2,'street');r('prop.lamp_walk','פנס לד','y',7,10,'street');r('prop.lamp_led','פנס לד (אירוס)','y',6,8.5,'street')
r('prop.power_pole','עמוד חשמל','y',8,11,'street');r('prop.pylon_hv','עמוד מתח גבוה','y',30,45,'street');r('prop.elec_cabinet','ארון חשמל','y',1.2,1.6,'street');r('prop.hydrant','ברז כיבוי','y',.6,1.1,'street')
r('light.head','רמזור: גובה הראש','y',.84,.95,'signal');r('light.head','רמזור: רוחב הראש','x',.26,.33,'signal');r('prop.traffic_light','רמזור: גובה כולל','y',3.1,3.6,'street')
r('prop.crossing_pole','עמוד מעבר חציה','y',2.5,3.2,'street')
r('street.kerb','אבן שפה מעל הכביש','y',.10,.15,'street');r('street.bay','מפרץ חניה: רוחב','x',2.0,2.5,'access');r('street.bay','מפרץ חניה: אורך','z',5.0,6.0,'access');r('street.clear','מרווח בין מכונית נוסעת לחונה','x',.3,1.5,'street')
# houses
r('prop.door_leaf','דלת כניסה','x',.95,1.05,'user');r('prop.door_leaf','דלת כניסה','y',2.05,2.15,'user');r('prop.door_city0','דלת בניין','y',2.1,2.5,'build')
r('prop.door_frame','גגון מעל דלת','y',2.3,2.6,'build')
r('house.storey','גובה קומה','y',2.9,3.2,'build');r('house.ceiling','גובה תקרה בחדר','y',2.7,2.8,'user');r('house.step','מדרגה: רום','y',.15,.175,'build');r('house.rail','מעקה מדרגות','y',.9,1.1,'build')
r('kit.house','חלון רגיל','x',1.2,1.6,'build');r('kit.house','חלון רגיל','y',1.1,1.5,'build');r('kit.houseS','חלון שירותים','x',.6,.95,'build');r('kit.houseD','יציאה למרפסת','y',2.1,2.35,'build');r('kit.balD','דלת מרפסת','y',2.1,2.35,'build')
r('kit.apt','חלון דירה','x',1.2,1.8,'build');r('kit.tus','חלון עם תריסים פתוחים','x',2.0,2.6,'build');r('kit.gas','בלון גז','y',1.25,1.4,'prod')
r('fence.rail','גדר סורגים (מעל הקיר)','y',.9,1.3,'build');r('fence.slat','גדר שלבים','y',1.0,1.5,'build');r('fence.mesh','גדר רשת','y',1.4,2.0,'build');r('fence.wall','קיר גינה (חציון)','y',.7,1.8,'build')
r('prop.solar_heater','דוד שמש','y',1.6,2.1,'prod');r('prop.solar_heater','דוד שמש','x',1.6,2.1,'prod');r('prop.ac_unit','מנוע מזגן','x',.78,.92,'prod');r('prop.ac_unit','מנוע מזגן','y',.55,.7,'prod');r('prop.ac_unit','מנוע מזגן','z',.29,.37,'prod');r('dish.d','צלחת לוויין: קוטר','x',.6,.9,'prod')
r('karaso.h','מרכז קרסו','y',9,10,'user');r('mall.h','קניון ההדרים (מהמדרכה)','y',11,15,'build')
# plants
r('palm.h','דקל','y',11,18,'user');r('prop.ey_cypress','ברוש','y',7,12,'user');r('tree.p50','עץ רחוב, חציון גובה','y',4.5,8,'plant');r('tree.p95','עץ גדול','y',7,13,'plant');r('tree.ratio','רוחב הצמרת / גובה','x',.6,1.1,'plant')
r('bush.h','שיחים, חציון','y',.7,1.6,'plant')
# animals
r('cat.shoulder','חתול: גובה כתף','y',.23,.25,'cat');r('cat.body','חתול: אורך גוף','z',.43,.5,'cat')
# furniture (as drawn)
for k,he,rows in(('sofa3','ספה תלת',[('x',1.78,2.44,'sofa'),('y',.76,.91,'sofa')]),('sofa2','ספה דו',[('x',1.4,1.85,'prod')]),('armch','כורסה',[('x',.75,1.0,'prod')]),('ctrec','שולחן סלון',[('y',.35,.46,'coffee')]),('dinrec','שולחן אוכל',[('y',.71,.76,'table'),('x',1.6,2.2,'prod')]),('dinrnd','שולחן עגול',[('y',.71,.76,'table')]),
  ('chw','כיסא',[('y',.76,.95,'prod')]),('stool','כיסא בר',[('y',.8,1.1,'prod')]),('kitw','משטח מטבח',[('t',.86,.95,'counter'),('z',.6,.67,'prod')]),('isl','אי',[('t',.86,.95,'counter')]),('fr1','מקרר',[('x',.83,.93,'prod'),('y',1.75,1.95,'prod')]),('oven','תנור בנוי',[('x',.59,.64,'prod')]),
  ('bedu','מיטה זוגית',[('x',1.5,2.0,'prod'),('z',1.98,2.25,'prod')]),('beds','מיטת יחיד',[('x',.9,1.05,'prod'),('z',1.95,2.12,'prod')]),('crib','עריסה',[('x',.65,.78,'prod'),('z',1.24,1.42,'prod')]),('nst','שידת לילה',[('y',.45,.62,'prod')]),('wardh','ארון',[('y',2.1,2.45,'prod'),('z',.55,.65,'prod')]),
  ('tvw','טלוויזיה 75 אינץ',[('x',1.65,1.72,'prod'),('y',.94,1.0,'prod')]),('wc','אסלה',[('t',.4,.46,'prod'),('x',.35,.4,'prod')]),('tubb','אמבטיה',[('x',1.6,1.8,'prod'),('y',.52,.63,'prod')]),('showr','מקלחון',[('y',1.9,2.15,'prod')]),('wash','מכונת כביסה',[('x',.59,.61,'prod'),('y',.84,.87,'prod')]),
  ('deskm','שולחן עבודה',[('t',.72,.76,'prod')]),('chairo','כיסא משרדי',[('y',.9,1.25,'prod')]),('pianou','פסנתר עומד',[('y',1.1,1.32,'prod'),('x',1.4,1.55,'prod')]),('o_pooltable','ביליארד',[('t',.75,1.0,'prod')]),('ac','מזגן עילי',[('x',.75,1.1,'prod'),('y',.27,.34,'prod')]),('ball','כדורגל',[('y',.215,.225,'prod')]),('mirf','מראת עמידה',[('y',1.5,1.9,'prod')])):
    for a,lo,hi,s in rows:r('home.'+k,he,a,lo,hi,s)
json.dump(R,open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'real_sizes.json'),'w'),ensure_ascii=False,indent=0)
print(len(R),'rows,',sum(x['ok'] for x in R),'with a source that was read')
