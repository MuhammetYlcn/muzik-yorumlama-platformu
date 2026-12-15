import { instance } from "@viz-js/viz"; import fs from "fs";
// [sutun, tip, ihlal, altAlan?]
const D="datetime2(0)",s2=x=>`2NF: sarki_id → ${x}`;
const T={
katalog_bozuk:[["sarki_id","int"],["sarki_adi","nvarchar(150)"],["sira_no","smallint"],["sure_sn","int"],["tur_id","int"],["tur_adi","nvarchar(50)","3NF: tur_id → tur_adi"],["album_id","int"],["album_adi","nvarchar(150)","3NF: album_id → album_adi"],["cikis_tarihi","date","3NF: album_id → cikis_tarihi"],
["sanatcilar","nvarchar(max)","1NF: tek hücrede liste"],["sanatci_id","","",1],["sanatci_adi","","2NF: sanatci_id → sanatci_adi",1],["ulke","","2NF: sanatci_id → ulke",1],["rol","","",1],
["album_sanatcilari","nvarchar(max)","1NF: tek hücrede liste"],["sanatci_id","","",1],
["sarki_puan_toplami","decimal(10,1)"],["sarki_puanlama_sayisi","int"],["album_puan_toplami","decimal(10,1)","3NF: album_id → album_puan_toplami"],["album_puanlama_sayisi","int","3NF: album_id → album_puanlama_sayisi"]],
kullanici_bozuk:[["kullanici_id","int"],["kullanici_adi","nvarchar(30)"],["eposta","nvarchar(100)"],["sifre_hash","varchar(255)"],["dogum_tarihi","date"],["kayit_tarihi",D],
["takip_edilenler","nvarchar(max)","1NF: tek hücrede liste"],["takip_edilen_id","","",1],["tarih","","",1],
["dinlemeler","nvarchar(max)","1NF: tek hücrede liste"],["dinleme_id","","",1],["album_id / sarki_id","","",1],["dinleme_tarihi","","",1],
["dinlenecekler","nvarchar(max)","1NF: tek hücrede liste"],["liste_id","","",1],["album_id / sarki_id","","",1],["ekleme_tarihi","","",1],
["album_favori","nvarchar(max)","1NF: tek hücrede liste"],["sira","","",1],["album_id","","",1],
["sarki_favori","nvarchar(max)","1NF: tek hücrede liste"],["sira","","",1],["sarki_id","","",1]],
inceleme_bozuk:[["inceleme_id","int"],["kullanici_id","int"],["album_id","int"],["album_adi","nvarchar(150)","3NF: album_id → album_adi"],["sarki_id","int"],["puan","decimal(2,1)"],["inceleme_metni","nvarchar(2000)"],["olusturma_tarihi",D],["guncelleme_tarihi",D],
["begenenler","nvarchar(max)","1NF: tek hücrede liste"],["kullanici_id","","",1],["kullanici_adi","","BCNF: kullanici_id → kullanici_adi",1],["tarih","","",1],
["yorumlar","nvarchar(max)","1NF: tek hücrede liste"],["yorum_id","","",1],["kullanici_id","","",1],["metin","","",1],["tarih","","",1],["ust_yorum_id","","",1],["inceleme_id","","3NF: ust_yorum_id → inceleme_id",1]]};
const bg={"1NF":"#f9d4d4","2NF":"#fbd9b0","3NF":"#fdf3b8","BCN":"#e0d0f5"};
const key=Object.entries({"1NF":"1NF","2NF":"2NF","3NF":"3NF","BCN":"BCNF"}).map(([k,v])=>`<TD BGCOLOR="${bg[k]}">  ${v}  </TD>`).join("");
let d='digraph{graph[rankdir=TB,nodesep=0.6,bgcolor=white,pad=0.4,fontname="Arial",labelloc=t,fontsize=24,label=<<TABLE BORDER="0" CELLSPACING="6"><TR><TD COLSPAN="4"><B>Normalize edilmemiş tasarım (3 tablo, PK ve FK yok)</B></TD></TR><TR>'+key+'</TR><TR><TD COLSPAN="4"><FONT POINT-SIZE="13">Girintili satırlar, listenin içindeki alanlardır. Renk, o alanın hangi aşamada düzeleceğini gösterir.</FONT></TD></TR></TABLE>>];node[shape=plain,fontname="Arial",fontsize=12];';
for(const[n,cs]of Object.entries(T))d+=`${n}[label=<<TABLE BORDER="1" COLOR="#a12a2a" CELLBORDER="0" CELLSPACING="0" CELLPADDING="4"><TR><TD COLSPAN="3" BGCOLOR="#a12a2a"><FONT COLOR="white" POINT-SIZE="14"><B>${n}</B></FONT></TD></TR>`+cs.map(([a,t,m,s])=>{const b=m?bg[m.slice(0,3)]:"white";return `<TR><TD ALIGN="LEFT" BGCOLOR="${b}">${s?"&#160;&#160;&#160;&#160;&#8627; ":""}${a}</TD><TD ALIGN="LEFT" BGCOLOR="${b}"><FONT COLOR="#555555">${t||" "}</FONT></TD><TD ALIGN="LEFT" BGCOLOR="${b}"><FONT COLOR="#8a1f1f" POINT-SIZE="11">${m||" "}</FONT></TD></TR>`}).join("")+"</TABLE>>];";
d+="{rank=same;katalog_bozuk;kullanici_bozuk;inceleme_bozuk}}";
const svg=(await instance()).renderString(d,{format:"svg"});fs.writeFileSync("boz.svg",svg);
const[,w,h]=svg.match(/<svg width="(\d+)pt" height="(\d+)pt"/);
fs.writeFileSync("boz.html",`<!DOCTYPE html><meta charset=utf-8><style>body{margin:0}svg{width:${w}pt;height:${h}pt;display:block}</style>`+svg.slice(svg.indexOf("<svg")));
console.log(`${Math.ceil(w*4/3)+2},${Math.ceil(h*4/3)+2}`);
