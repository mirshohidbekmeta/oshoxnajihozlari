// Vercel Serverless Function: POST /api/order
const CATALOG = {"1": {"name": "Silikon oshxona tagligi", "price": 59000}, "2": {"name": "Yog‘och kesish taxtalari to‘plami", "price": 189000}, "3": {"name": "Dumaloq yog‘och kesish taxtasi", "price": 89100}, "4": {"name": "Rangli oshxona pichoqlari — 5 dona", "price": 159000}, "5": {"name": "Qora tutqichli pichoqlar to‘plami", "price": 219000}, "6": {"name": "Oshxona pichog‘i — qora tutqichli", "price": 79000}, "7": {"name": "Universal oshxona pichog‘i", "price": 69000}, "8": {"name": "Ikki pichoqli to‘plam", "price": 149000}, "9": {"name": "Yog‘och tutqichli pichoqlar — 3 dona", "price": 179000}, "10": {"name": "Qora oshxona anjomlari stendi", "price": 224100}, "11": {"name": "Havorang silikon anjomlar to‘plami", "price": 279000}, "12": {"name": "Binafsha spagetti qoshiq", "price": 39000}, "13": {"name": "Yog‘och tutqichli makaron anjomi", "price": 49000}, "14": {"name": "Metall oshxona anjomlari — 6 dona", "price": 229000}, "15": {"name": "Oshxona anjomlari — 10 dona", "price": 299000}, "16": {"name": "Uzun tutqichli oshxona cho‘michi", "price": 45000}, "17": {"name": "Silikon kurakchalar to‘plami", "price": 161100}, "18": {"name": "Yog‘och tutqichli silikon qoshiq", "price": 39000}, "19": {"name": "Kulrang anjomlar stendi", "price": 269000}, "20": {"name": "Oshxona sanchqi-qoshiq to‘plami", "price": 199000}, "21": {"name": "Oq-havorang anjomlar to‘plami", "price": 259000}, "22": {"name": "Kulrang silikon anjomlar stendi", "price": 239000}, "23": {"name": "Qora oshxona anjomlari jamlanmasi", "price": 289000}, "24": {"name": "Oq silikon anjomlar to‘plami", "price": 259000}, "25": {"name": "To‘q kulrang anjomlar to‘plami", "price": 249000}, "26": {"name": "Keramik stendli oq anjomlar", "price": 319000}, "27": {"name": "Yashil silikon anjomlar to‘plami", "price": 269000}, "28": {"name": "Havorang oshxona anjomlari — komplekt", "price": 251100}, "29": {"name": "Devorga o‘rnatiladigan anjom ilgichi", "price": 89000}, "30": {"name": "Yashil kesish taxtasi", "price": 69000}, "31": {"name": "Stol anjomlari to‘plami", "price": 149000}, "32": {"name": "Sabzavot tozalagich", "price": 35000}};
const WINDOW_MS = 60_000, MAX_REQUESTS = 5;
const requests = new Map(); // Best-effort per-instance rate limit; use Upstash/Redis for distributed production limits.
function reply(res,status,data){res.status(status).setHeader("Content-Type","application/json; charset=utf-8").end(JSON.stringify(data))}
function clean(v,max=250){return String(v??"").trim().replace(/[<>]/g,"").slice(0,max)}
module.exports = async (req,res)=>{
  if(req.method!=="POST"){res.setHeader("Allow","POST");return reply(res,405,{error:"Faqat POST so‘rovi qabul qilinadi."})}
  const ip=(req.headers["x-forwarded-for"]||"unknown").split(",")[0].trim(), now=Date.now();
  const prev=requests.get(ip)||[];const recent=prev.filter(t=>now-t<WINDOW_MS);
  if(recent.length>=MAX_REQUESTS)return reply(res,429,{error:"Juda ko‘p so‘rov. Birozdan keyin urinib ko‘ring."});
  recent.push(now);requests.set(ip,recent);
  try{
    const body=typeof req.body==="string"?JSON.parse(req.body):req.body||{};
    const c=body.customer||{};
    if(clean(c.website,100))return reply(res,200,{ok:true}); // honeypot
    const customer={name:clean(c.name,80),phone:clean(c.phone,25),region:clean(c.region,60),district:clean(c.district,60),address:clean(c.address,250),note:clean(c.note,500)};
    if(customer.name.length<3||!/^[+0-9() -]{9,20}$/.test(customer.phone)||!customer.region||!customer.district||customer.address.length<5)
      return reply(res,400,{error:"Mijoz ma’lumotlarini to‘liq va to‘g‘ri kiriting."});
    if(!Array.isArray(body.items)||body.items.length<1||body.items.length>32)return reply(res,400,{error:"Mahsulotlar ro‘yxati noto‘g‘ri."});
    let total=0,lines=[];
    for(const item of body.items){
      const id=Number(item.id),qty=Number(item.qty),p=CATALOG[id];
      if(!p||!Number.isInteger(qty)||qty<1||qty>20)return reply(res,400,{error:"Mahsulot identifikatori yoki miqdori noto‘g‘ri."});
      const subtotal=p.price*qty;total+=subtotal;lines.push(`${lines.length+1}. ${p.name}\n   Miqdori: ${qty}\n   Narxi: ${subtotal.toLocaleString("uz-UZ")} so‘m`);
    }
    const token=process.env.TELEGRAM_BOT_TOKEN,chat=process.env.TELEGRAM_CHAT_ID;
    if(!token||!chat)return reply(res,503,{error:"Telegram sozlanmagan. Vercel Environment Variables bo‘limiga bot tokeni va chat ID kiriting."});
    const message=`🛍 KITCHENPRO — YANGI BUYURTMA\n\n👤 Mijoz: ${customer.name}\n📞 Telefon: ${customer.phone}\n📍 Manzil: ${customer.region}, ${customer.district}, ${customer.address}\n\n📦 MAHSULOTLAR:\n${lines.join("\n")}\n\n💰 UMUMIY SUMMA: ${total.toLocaleString("uz-UZ")} so‘m\n\n📝 Izoh: ${customer.note||"—"}\n🕒 Buyurtma vaqti: ${new Date().toLocaleString("uz-UZ",{timeZone:"Asia/Tashkent"})}`;
    const tg=await fetch(`https://api.telegram.org/bot${token}/sendMessage`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({chat_id:chat,text:message})});
    const result=await tg.json();
    if(!tg.ok||!result.ok)return reply(res,502,{error:"Telegram xabarni qabul qilmadi. Bot tokeni, Chat ID va botga /start yuborilganini tekshiring."});
    return reply(res,200,{ok:true});
  }catch(err){console.error("order error",err);return reply(res,500,{error:"Serverda kutilmagan xatolik yuz berdi."})}
};
