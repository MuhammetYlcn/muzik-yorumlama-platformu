import { instance } from "@viz-js/viz"; import fs from "fs";
const viz=await instance();
// sutun: "ad tip anahtar[?]"  anahtar: PK FK PK,FK UQ -   ? = NULL
const c=s=>s.split(";").map(x=>{const[a,t,k="-"]=x.trim().split(/\s+/);return{a,t,n:k.endsWith("?"),k:k.replace("?","").replace("-","")}});
const D="datetime2(0)";
const kullanici=`kullanici_id int PK;kullanici_adi nvarchar(30) UQ;eposta nvarchar(100) UQ;sifre_hash varchar(255);dogum_tarihi date -?;kayit_tarihi ${D}`;
const takip=`takip_eden_id int PK,FK;takip_edilen_id int PK,FK;tarih ${D}`;
const hedef=(id,tar,al,sa)=>`${id} int PK;kullanici_id int FK;album_id int ${al}?;sarki_id int ${sa}?;${tar} ${D}`;
const inc=(al,sa,adi)=>`inceleme_id int PK;kullanici_id int FK;album_id int ${al}?;${adi?"album_adi nvarchar(150) -?;":""}sarki_id int ${sa}?;puan decimal(2,1);inceleme_metni nvarchar(2000) -?;olusturma_tarihi ${D};guncelleme_tarihi ${D} -?`;
const beg=x=>`kullanici_id int PK,FK;inceleme_id int PK,FK;${x?"kullanici_adi nvarchar(30);":""}tarih ${D}`;
const yorum1=`yorum_id int PK;kullanici_id int FK;metin nvarchar(1000);tarih ${D};inceleme_id int FK;ust_yorum_id int FK?`;
const sarkiGovde="sira_no smallint -?;sure_sn int";
const ortak=(al,sa)=>({kullanici,takip,dinleme_kaydi:hedef("dinleme_id","dinleme_tarihi",al,sa),dinlenecekler:hedef("liste_id","ekleme_tarihi",al,sa),album_favori:`kullanici_id int PK,FK;album_id int PK${al==="FK"?",FK":""};sira tinyint`,sarki_favori:`kullanici_id int PK,FK;sarki_id int PK,FK;sira tinyint`});
const SARKI1="sarki_id int PK;sarki_adi nvarchar(150);"+sarkiGovde+";tur_id int;tur_adi nvarchar(50);album_id int -?;album_adi nvarchar(150) -?;cikis_tarihi date -?;sarki_puan_toplami decimal(10,1);sarki_puanlama_sayisi int;album_puan_toplami decimal(10,1) -?;album_puanlama_sayisi int -?";
const SR=["inceleme_1nf","dinleme_kaydi","dinlenecekler"].map(x=>"sarki_1nf.sarki_id "+x+".sarki_id o").concat("sarki_1nf.sarki_id sarki_favori.sarki_id");
const OR=["inceleme_1nf.inceleme_id begeni_1nf.inceleme_id","kullanici.kullanici_id begeni_1nf.kullanici_id","inceleme_1nf.inceleme_id yorum_1nf.inceleme_id","kullanici.kullanici_id yorum_1nf.kullanici_id","yorum_1nf.yorum_id yorum_1nf.ust_yorum_id o","kullanici.kullanici_id inceleme_1nf.kullanici_id"];
const stages=[
{f:"nf_1_1NF",t:"1NF sonrası: her hücrede tek değer",
 T:{...ortak("-","FK"),sarki_1nf:SARKI1,sarki_sanatci_1nf:"sarki_id int PK,FK;sanatci_id int PK;rol nvarchar(10);sanatci_adi nvarchar(100);ulke nvarchar(60) -?",album_sanatci:"album_id int PK;sanatci_id int PK",inceleme_1nf:inc("-","FK",1),begeni_1nf:beg(1),yorum_1nf:yorum1},
 yeni:"*",
 M:{sarki_sanatci_1nf:{sanatci_adi:"2NF: sanatci_id → sanatci_adi",ulke:"2NF: sanatci_id → ulke"}},
 R:["sarki_1nf.sarki_id sarki_sanatci_1nf.sarki_id",...SR,...OR]},
{f:"nf_2_2NF",t:"2NF sonrası: kısmi bağımlılık yok",
 T:{...ortak("-","FK"),sanatci:"sanatci_id int PK;ad nvarchar(100);ulke nvarchar(60) -?",sarki_sanatci:"sarki_id int PK,FK;sanatci_id int PK,FK;rol nvarchar(10)",sarki_1nf:SARKI1,album_sanatci:"album_id int PK;sanatci_id int PK,FK",inceleme_1nf:inc("-","FK",1),begeni_1nf:beg(1),yorum_1nf:yorum1},
 yeni:"sanatci sarki_sanatci",
 M:{sarki_1nf:{tur_adi:"3NF: tur_id → tur_adi",album_adi:"3NF: album_id → album_adi",cikis_tarihi:"3NF: album_id → cikis_tarihi",album_puan_toplami:"3NF: album_id → album_puan_toplami",album_puanlama_sayisi:"3NF: album_id → album_puanlama_sayisi"},inceleme_1nf:{album_adi:"3NF: album_id → album_adi"},yorum_1nf:{inceleme_id:"3NF: ust_yorum_id → inceleme_id"}},
 R:["sanatci.sanatci_id sarki_sanatci.sanatci_id","sanatci.sanatci_id album_sanatci.sanatci_id","sarki_1nf.sarki_id sarki_sanatci.sarki_id",...SR,...OR]}];
const T3=b=>({...ortak("FK","FK"),sanatci:stages[1].T.sanatci,tur:"tur_id int PK;ad nvarchar(50) UQ",album:"album_id int PK;ad nvarchar(150);cikis_tarihi date -?;puan_toplami decimal(10,1);puanlama_sayisi int;ortalama hesaplanan -?",sarki:"sarki_id int PK;album_id int FK?;tur_id int FK;ad nvarchar(150);"+sarkiGovde+";puan_toplami decimal(10,1);puanlama_sayisi int;ortalama hesaplanan -?",sarki_sanatci:stages[1].T.sarki_sanatci,album_sanatci:"album_id int PK,FK;sanatci_id int PK,FK",inceleme:inc("FK","FK",0),[b]:beg(b==="begeni_1nf"),yorum:`yorum_id int PK;kullanici_id int FK;metin nvarchar(1000);tarih ${D}`,ana_yorum:"yorum_id int PK,FK;inceleme_id int FK",cevap_yorum:"yorum_id int PK,FK;ust_yorum_id int FK"});
const R3=b=>["sanatci.sanatci_id sarki_sanatci.sanatci_id","sanatci.sanatci_id album_sanatci.sanatci_id","album.album_id album_sanatci.album_id","album.album_id sarki.album_id o","tur.tur_id sarki.tur_id","sarki.sarki_id sarki_sanatci.sarki_id","sarki.sarki_id inceleme.sarki_id o","album.album_id inceleme.album_id o","sarki.sarki_id dinleme_kaydi.sarki_id o","album.album_id dinleme_kaydi.album_id o","sarki.sarki_id dinlenecekler.sarki_id o","album.album_id dinlenecekler.album_id o","album.album_id album_favori.album_id","sarki.sarki_id sarki_favori.sarki_id",`inceleme.inceleme_id ${b}.inceleme_id`,`kullanici.kullanici_id ${b}.kullanici_id`,"kullanici.kullanici_id inceleme.kullanici_id","kullanici.kullanici_id yorum.kullanici_id","yorum.yorum_id ana_yorum.yorum_id 1","yorum.yorum_id cevap_yorum.yorum_id 1","yorum.yorum_id cevap_yorum.ust_yorum_id","inceleme.inceleme_id ana_yorum.inceleme_id"];
stages.push({f:"nf_3_3NF",t:"3NF sonrası: geçişli bağımlılık yok",T:T3("begeni_1nf"),yeni:"tur album sarki inceleme yorum ana_yorum cevap_yorum",M:{begeni_1nf:{kullanici_adi:"BCNF: kullanici_id → kullanici_adi"}},R:R3("begeni_1nf")});
stages.push({f:"nf_4_BCNF",t:"BCNF sonrası: her bağımlılığın solu süper anahtar",T:T3("inceleme_begeni"),yeni:"inceleme_begeni",M:{},R:R3("inceleme_begeni")});
const K=["kullanici.kullanici_id takip.takip_eden_id","kullanici.kullanici_id takip.takip_edilen_id","kullanici.kullanici_id dinleme_kaydi.kullanici_id","kullanici.kullanici_id dinlenecekler.kullanici_id","kullanici.kullanici_id album_favori.kullanici_id","kullanici.kullanici_id sarki_favori.kullanici_id"];
const bg={"2N":"#fbe3c8","3N":"#fdf0cf","BC":"#e6d9f5"};
const M3={sarki_1nf:{tur_adi:"3NF: tur_id → tur_adi",album_adi:"3NF: album_id → album_adi",cikis_tarihi:"3NF: album_id → cikis_tarihi",album_puan_toplami:"3NF: album_id → album_puan_toplami",album_puanlama_sayisi:"3NF: album_id → album_puanlama_sayisi"},inceleme_1nf:{album_adi:"3NF: album_id → album_adi"},yorum_1nf:{inceleme_id:"3NF: ust_yorum_id → inceleme_id"}},MB={begeni_1nf:{kullanici_adi:"BCNF: kullanici_id → kullanici_adi"}};
Object.assign(stages[0].M,M3,MB);Object.assign(stages[1].M,MB);
const ad=[{}, {sarki_1nf:"sarki_2nf",inceleme_1nf:"inceleme_2nf",begeni_1nf:"begeni_2nf",yorum_1nf:"yorum_2nf"},{begeni_1nf:"begeni_3nf"},{}];
ad.forEach((m,i)=>{let j=JSON.stringify(stages[i]);for(const[k,v]of Object.entries(m))j=j.replace(new RegExp("(?<![a-z_])"+k+"(?![a-z_0-9])","g"),v);stages[i]=JSON.parse(j)});
for(const s of stages){
 const R=[...s.R,...K].map(l=>l.split(" ")),N=Object.keys(s.T);
 // kontrol: her FK sutununun bir iliskisi olmali ve tersi
 const fk=new Set(R.map(r=>r[1]));
 for(const n of N)for(const x of c(s.T[n]))if(x.k.includes("FK")!==fk.has(n+"."+x.a))console.log("UYUMSUZ",s.f,n,x.a);
 for(const[p,q]of R)for(const e of[p,q]){const[n,a]=e.split(".");if(!s.T[n]||!c(s.T[n]).some(x=>x.a===a))console.log("YOK",s.f,e)}
 let d=`digraph{graph[rankdir=LR,nodesep=0.35,ranksep=1.4,bgcolor=white,pad=0.4,fontname="Arial",labelloc=t,fontsize=24,label=<<TABLE BORDER="0" CELLSPACING="6"><TR><TD><B>${s.t} (${N.length} tablo, ${R.length} ilişki)</B></TD></TR><TR><TD><FONT POINT-SIZE="14">${Object.keys(s.M).length?"Yeşil: bu adımda oluşan tablo. Renkli satır: henüz düzelmemiş ihlal (turuncu 2NF, sarı 3NF, mor BCNF).":"Yeşil: bu adımda oluşan tablo. İhlal kalmadı."}</FONT></TD></TR></TABLE>>];node[shape=plain,fontname="Arial",fontsize=12];edge[arrowsize=0.9,penwidth=1.3,color="#4a5568"];`;
 const yeni=s.yeni.split(" ");
 for(const n of N){const h=s.yeni==="*"||yeni.includes(n)?"#2f6b3a":"#4a5568",M=s.M[n]||{};
  d+=`${n}[label=<<TABLE BORDER="1" COLOR="${h}" CELLBORDER="0" CELLSPACING="0" CELLPADDING="4"><TR><TD COLSPAN="4" BGCOLOR="${h}"><FONT COLOR="white" POINT-SIZE="14"><B>${n}</B></FONT></TD></TR>`+c(s.T[n]).map(x=>{const m=M[x.a],b=m?bg[m.slice(0,2)]:x.k.includes("PK")?"#eef1f5":"white";
   return `<TR><TD PORT="${x.a}_l" ALIGN="LEFT" BGCOLOR="${b}"><B>${x.k||" "}</B></TD><TD ALIGN="LEFT" BGCOLOR="${b}">${x.k.includes("PK")?`<B>${x.a}</B>`:x.a}</TD><TD ALIGN="LEFT" BGCOLOR="${b}"><FONT COLOR="#555555">${x.t}${x.n?" NULL":""}</FONT></TD><TD PORT="${x.a}_r" ALIGN="LEFT" BGCOLOR="${b}"><FONT COLOR="#8a1f1f" POINT-SIZE="11">${m||" "}</FONT></TD></TR>`}).join("")+"</TABLE>>];"}
 for(const[p,q,f]of R){const[a,b]=p.split("."),[x,y]=q.split("."),self=a===x;
  d+=`${a}:${b}_r:e->${x}:${y}_${self?"r:e":"l:w"}[dir=both,arrowtail=${f==="o"?"teeodot":"teetee"},arrowhead=${f==="1"?"teeodot":"crowodot"}];`}
 const svg=viz.renderString(d+"}",{format:"svg"});fs.writeFileSync(s.f+".svg",svg);
 const[,w,h]=svg.match(/<svg width="(\d+)pt" height="(\d+)pt"/);
 fs.writeFileSync(s.f+".html",`<!DOCTYPE html><meta charset=utf-8><style>body{margin:0}svg{width:${w}pt;height:${h}pt;display:block}</style>`+svg.slice(svg.indexOf("<svg")));
 console.log(s.f,Math.ceil(w*4/3)+2,Math.ceil(h*4/3)+2,N.length,R.length);
}
