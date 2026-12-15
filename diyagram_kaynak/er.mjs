import { instance } from "@viz-js/viz"; import fs from "fs";
const C={k:["#1d4e89","#eaf1fa"],u:["#2f6b3a","#eaf5ec"],e:["#9a5b00","#fdf3e2"],s:["#7a2e6b","#f8ebf5"],i:["#555555","#f0f0f0"]};
// [sutun, tip, isaret, not]   ?=NULL olabilir
const T={
sanatci:["k",["sanatci_id","int","PK","identity"],["ad","nvarchar(100)"],["ulke","nvarchar(60)","","NULL"]],
tur:["k",["tur_id","int","PK","identity"],["ad","nvarchar(50)","UQ"]],
album:["k",["album_id","int","PK","identity"],["ad","nvarchar(150)"],["cikis_tarihi","date","","NULL"],["puan_toplami","decimal(10,1)"],["puanlama_sayisi","int"],["ortalama","hesaplanan","","NULL"]],
sarki:["k",["sarki_id","int","PK","identity"],["album_id","int","FK","NULL"],["tur_id","int","FK"],["ad","nvarchar(150)"],["sira_no","smallint","","NULL"],["sure_sn","int"],["puan_toplami","decimal(10,1)"],["puanlama_sayisi","int"],["ortalama","hesaplanan","","NULL"]],
album_sanatci:["k",["album_id","int","PK,FK"],["sanatci_id","int","PK,FK"]],
sarki_sanatci:["k",["sarki_id","int","PK,FK"],["sanatci_id","int","PK,FK"],["rol","nvarchar(10)"]],
kullanici:["u",["kullanici_id","int","PK","identity"],["kullanici_adi","nvarchar(30)","UQ"],["eposta","nvarchar(100)","UQ"],["sifre_hash","varchar(255)"],["dogum_tarihi","date","","NULL"],["kayit_tarihi","datetime2(0)"]],
dinlenecekler:["u",["liste_id","int","PK","identity"],["kullanici_id","int","FK"],["album_id","int","FK","NULL"],["sarki_id","int","FK","NULL"],["ekleme_tarihi","datetime2(0)"]],
album_favori:["u",["kullanici_id","int","PK,FK"],["album_id","int","PK,FK"],["sira","tinyint","","1-3"]],
sarki_favori:["u",["kullanici_id","int","PK,FK"],["sarki_id","int","PK,FK"],["sira","tinyint","","1-3"]],
dinleme_kaydi:["e",["dinleme_id","int","PK","identity"],["kullanici_id","int","FK"],["album_id","int","FK","NULL"],["sarki_id","int","FK","NULL"],["dinleme_tarihi","datetime2(0)"]],
inceleme:["e",["inceleme_id","int","PK","identity"],["kullanici_id","int","FK"],["album_id","int","FK","NULL"],["sarki_id","int","FK","NULL"],["puan","decimal(2,1)"],["inceleme_metni","nvarchar(2000)","","NULL"],["olusturma_tarihi","datetime2(0)"],["guncelleme_tarihi","datetime2(0)","","NULL"]],
takip:["s",["takip_eden_id","int","PK,FK"],["takip_edilen_id","int","PK,FK"],["tarih","datetime2(0)"]],
inceleme_begeni:["s",["kullanici_id","int","PK,FK"],["inceleme_id","int","PK,FK"],["tarih","datetime2(0)"]],
yorum:["s",["yorum_id","int","PK","identity"],["kullanici_id","int","FK"],["metin","nvarchar(1000)"],["tarih","datetime2(0)"]],
ana_yorum:["s",["yorum_id","int","PK,FK"],["inceleme_id","int","FK"]],
cevap_yorum:["s",["yorum_id","int","PK,FK"],["ust_yorum_id","int","FK"]]};
const R=`sanatci.sanatci_id album_sanatci.sanatci_id
album.album_id album_sanatci.album_id
album.album_id sarki.album_id o
sanatci.sanatci_id sarki_sanatci.sanatci_id
sarki.sarki_id sarki_sanatci.sarki_id
tur.tur_id sarki.tur_id
kullanici.kullanici_id dinlenecekler.kullanici_id
album.album_id dinlenecekler.album_id o
sarki.sarki_id dinlenecekler.sarki_id o
kullanici.kullanici_id album_favori.kullanici_id
album.album_id album_favori.album_id
kullanici.kullanici_id sarki_favori.kullanici_id
sarki.sarki_id sarki_favori.sarki_id
kullanici.kullanici_id dinleme_kaydi.kullanici_id
album.album_id dinleme_kaydi.album_id o
sarki.sarki_id dinleme_kaydi.sarki_id o
kullanici.kullanici_id inceleme.kullanici_id
album.album_id inceleme.album_id o
sarki.sarki_id inceleme.sarki_id o
kullanici.kullanici_id takip.takip_eden_id
kullanici.kullanici_id takip.takip_edilen_id
kullanici.kullanici_id inceleme_begeni.kullanici_id
inceleme.inceleme_id inceleme_begeni.inceleme_id
kullanici.kullanici_id yorum.kullanici_id
yorum.yorum_id ana_yorum.yorum_id 1
inceleme.inceleme_id ana_yorum.inceleme_id
yorum.yorum_id cevap_yorum.yorum_id 1
yorum.yorum_id cevap_yorum.ust_yorum_id`.split("\n").map(l=>l.split(" "));
let d=`digraph{graph[rankdir=LR,nodesep=0.35,ranksep=1.5,bgcolor=white,pad=0.4,fontname="Arial",labelloc=t,fontsize=26,label=<<B>MuzikPlatformu - ER Diyagramı (${Object.keys(T).length} tablo, ${R.length} ilişki)</B>>];node[shape=plain,fontname="Arial",fontsize=12];edge[arrowsize=0.9,penwidth=1.3];`;
for(const[n,[g,...cols]]of Object.entries(T)){const[c,l]=C[g];
d+=`${n}[label=<<TABLE BORDER="1" COLOR="${c}" CELLBORDER="0" CELLSPACING="0" CELLPADDING="4" BGCOLOR="white"><TR><TD COLSPAN="4" BGCOLOR="${c}"><FONT COLOR="white" POINT-SIZE="14"><B>${n}</B></FONT></TD></TR>`+cols.map(([a,t,k="",m=""])=>{const pk=k.includes("PK");return `<TR><TD PORT="${a}_l" ALIGN="LEFT" BGCOLOR="${pk?l:"white"}"><B>${k||" "}</B></TD><TD ALIGN="LEFT" BGCOLOR="${pk?l:"white"}">${pk?`<B>${a}</B>`:a}</TD><TD ALIGN="LEFT" BGCOLOR="${pk?l:"white"}"><FONT COLOR="#555555">${t}</FONT></TD><TD PORT="${a}_r" ALIGN="LEFT" BGCOLOR="${pk?l:"white"}"><FONT COLOR="#888888" POINT-SIZE="10">${m||" "}</FONT></TD></TR>`}).join("")+`</TABLE>>];`;}
for(const[p,c,f]of R){const[a,b]=p.split("."),[x,y]=c.split(".");const self=a===x;
d+=`${a}:${b}_r:e->${x}:${y}_${self?"r":"l"}:${self?"e":"w"}[dir=both,color="${C[T[a][0]][0]}",arrowtail=${f==="o"?"teeodot":"teetee"},arrowhead=${f==="1"?"teeodot":"crowodot"}];`;}
d+="}";
fs.writeFileSync("er.svg",(await instance()).renderString(d,{format:"svg"}));
