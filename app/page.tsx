"use client";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { ShoppingBag, Search, Menu, X, MessageCircle, ShieldCheck, Plus, Pencil, Trash2, LogOut, Camera } from "lucide-react";

type Product = { id: string; name: string; description: string | null; price: number; category: string; image_url: string | null; barcode: string | null; active: boolean };
const categories = ["All", "Handbags", "Shoulder Bags", "Backpacks", "Travel Bags", "Clutches"];
const money = (n: number) => "PKR " + Number(n).toLocaleString("en-PK");
export default function Home() {
  const supabase = useMemo(() => createClient(), []);
  const [products,setProducts] = useState<Product[]>([]);
  const [loading,setLoading] = useState(true);
  const [category,setCategory] = useState("All");
  const [query,setQuery] = useState("");
  const [cart,setCart] = useState<Record<string,number>>({});
  const [adminOpen,setAdminOpen] = useState(false);
  const [user,setUser] = useState<any>(null);
  const [isAdmin,setIsAdmin] = useState(false);
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [notice,setNotice] = useState("");
  const [editing,setEditing] = useState<Product|null>(null);
  const [form,setForm] = useState({name:"",description:"",price:"",category:"Handbags",barcode:""});
  const [photo,setPhoto] = useState<File|null>(null);
  const [saving,setSaving] = useState(false);
  const [whatsapp,setWhatsapp] = useState("923114261901");
  useEffect(() => {
    void load();
    void supabase.auth.getUser().then(async ({data}) => {
      setUser(data.user);
      if(data.user) {
        const {data:profile} = await supabase.from("profiles").select("role").eq("id",data.user.id).maybeSingle();
        setIsAdmin(profile?.role === "admin");
      }
    });
    void supabase.from("store_settings").select("whatsapp").eq("id",1).maybeSingle().then(({data}) => { if(data?.whatsapp) setWhatsapp(data.whatsapp); });
  }, [supabase]);
  async function load() {
    setLoading(true);
    const {data,error} = await supabase.from("products").select("*").eq("active",true).order("created_at",{ascending:false});
    if(error) setNotice("Supabase setup pending: " + error.message);
    else setProducts((data||[]) as Product[]);
    setLoading(false);
  }
  const shown = products.filter(p => (category==="All" || p.category===category) && (p.name+" "+(p.description||"")).toLowerCase().includes(query.toLowerCase()));
  const count = Object.values(cart).reduce((a,b)=>a+b,0);
  const total = products.reduce((sum,p)=>sum+(cart[p.id]||0)*Number(p.price),0);
  function add(id:string){setCart(old=>({...old,[id]:(old[id]||0)+1}));}
  function orderWhatsApp(){
    const lines = products.filter(p=>cart[p.id]).map(p=>p.name+" × "+cart[p.id]+" — "+money(p.price*cart[p.id]));
    if(!lines.length) return;
    const msg = "Hello Eleganza! I would like to place an order:\n"+lines.join("\n")+"\nTotal: "+money(total);
    window.open("https://wa.me/"+whatsapp.replace(/\D/g,"")+"?text="+encodeURIComponent(msg),"_blank");
  }
  async function signIn(e:React.FormEvent){
    e.preventDefault(); setNotice("Signing in…");
    const {data,error}=await supabase.auth.signInWithPassword({email,password});
    if(error){setNotice(error.message);return;}
    const {data:profile}=await supabase.from("profiles").select("role").eq("id",data.user.id).maybeSingle();
    setUser(data.user); setIsAdmin(profile?.role==="admin");
    setNotice(profile?.role==="admin"?"Admin access granted.":"Signed in, but this account is not an admin.");
  }
  async function signOut(){await supabase.auth.signOut();setUser(null);setIsAdmin(false);setNotice("Signed out.");}
  function startEdit(p?:Product){setEditing(p||null);setForm(p?{name:p.name,description:p.description||"",price:String(p.price),category:p.category,barcode:p.barcode||""}:{name:"",description:"",price:"",category:"Handbags",barcode:""});setPhoto(null);}
  async function saveProduct(e:React.FormEvent){
    e.preventDefault(); if(!isAdmin) return; setSaving(true); setNotice("");
    let image_url=editing?.image_url||null;
    if(photo){
      const ext=photo.name.split(".").pop()||"jpg";
      const path=crypto.randomUUID()+"."+ext;
      const {error:upErr}=await supabase.storage.from("product-images").upload(path,photo,{upsert:false});
      if(upErr){setNotice(upErr.message);setSaving(false);return;}
      image_url=supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl;
    }
    const payload={name:form.name,description:form.description,price:Number(form.price),category:form.category,barcode:form.barcode||null,image_url,active:true};
    const result=editing?await supabase.from("products").update(payload).eq("id",editing.id):await supabase.from("products").insert(payload);
    if(result.error)setNotice(result.error.message); else {setNotice("Product saved.");startEdit();await load();}
    setSaving(false);
  }
  async function removeProduct(id:string){if(!isAdmin||!confirm("Delete this product?"))return;const {error}=await supabase.from("products").delete().eq("id",id);setNotice(error?.message||"Product deleted.");await load();}
  return <main>
    <header className="topbar"><a className="logo" href="#"><span className="logo-mark">E</span><span>Eleganza<small>WHERE STYLE MEETS ELEGANCE</small></span></a><nav><a href="#collection">Shop</a><a href="#about">About</a><button className="cartButton" onClick={()=>document.getElementById("cart")?.scrollIntoView({behavior:"smooth"})}><ShoppingBag size={17}/> Bag ({count})</button><button className="iconButton" aria-label="Admin" onClick={()=>setAdminOpen(!adminOpen)}><ShieldCheck size={19}/></button></nav></header>
    <section className="hero"><div className="heroText"><span className="eyebrow">A LITTLE LUXURY, EVERY DAY</span><h1>Carry your<br/><i>elegance.</i></h1><p>Discover thoughtfully selected bags for everyday moments, special occasions and journeys ahead.</p><a className="primary" href="#collection">Explore collection</a></div><div className="heroImage"><div className="heroBadge">TIMELESS<br/>STYLE</div></div></section>
    <section className="trust"><span>✦ Curated collections</span><span>✦ Easy WhatsApp ordering</span><span>✦ Personal service</span></section>
    <section className="section" id="collection"><div className="sectionTitle"><span className="eyebrow">THE ELEGANZA EDIT</span><h2>Find your perfect bag</h2><p>Pieces that bring beauty to every day.</p></div>
      <div className="searchbar"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search bags by name…"/></div>
      <div className="filters">{categories.map(c=><button key={c} className={category===c?"selected":""} onClick={()=>setCategory(c)}>{c}</button>)}</div>
      {loading?<p className="empty">Loading collection…</p>:shown.length===0?<p className="empty">No products yet. New arrivals will appear here soon.</p>:<div className="productGrid">{shown.map(p=><article className="product" key={p.id}><div className="productImage">{p.image_url?<img src={p.image_url} alt={p.name}/>:<div className="imagePlaceholder">ELEGANZA<br/><b>✧</b></div>}<button className="add" onClick={()=>add(p.id)} aria-label={"Add "+p.name}><Plus size={19}/></button></div><div className="productMeta"><span>{p.category}</span><h3>{p.name}</h3><p>{p.description}</p><strong>{money(p.price)}</strong></div></article>)}</div>}
    </section>
    <section className="section cartSection" id="cart"><div><span className="eyebrow">READY WHEN YOU ARE</span><h2>Your shopping bag</h2><p>Review your picks, then send your order to us on WhatsApp.</p></div><div className="cartBox">{products.filter(p=>cart[p.id]).map(p=><div className="cartLine" key={p.id}><span>{p.name} <small>× {cart[p.id]}</small></span><b>{money(p.price*cart[p.id])}</b><div><button onClick={()=>setCart(o=>({...o,[p.id]:Math.max(0,(o[p.id]||0)-1)}))}>−</button><button onClick={()=>add(p.id)}>+</button></div></div>)}<div className="cartTotal"><span>Total</span><b>{money(total)}</b></div><button className="primary full" onClick={orderWhatsApp} disabled={!count}><MessageCircle size={18}/> Order on WhatsApp</button></div></section>
    <section className="section about" id="about"><span className="eyebrow">THE ELEGANZA PROMISE</span><h2>Style, made personal.</h2><p>From everyday essentials to statement pieces, find a bag that feels like yours. Need help choosing? Message us and we’ll be happy to help.</p><a className="textLink" href={"https://wa.me/"+whatsapp.replace(/\D/g,"")}>Chat with Eleganza ↗</a></section>
    {adminOpen&&<section className="adminPanel"><div className="adminHead"><div><span className="eyebrow">STORE CONTROL</span><h2>Owner dashboard</h2></div><button className="iconButton" onClick={()=>setAdminOpen(false)}><X/></button></div>
      {!user?<form className="loginForm" onSubmit={signIn}><p>Sign in with your owner account.</p><input type="email" required placeholder="Owner email" value={email} onChange={e=>setEmail(e.target.value)}/><input type="password" required placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)}/><button className="primary">Sign in securely</button></form>:<div className="adminContent"><p>Signed in as {user.email}</p>{isAdmin?<><div className="adminActions"><button className="primary" onClick={()=>startEdit()}><Plus size={16}/> Add product</button><button className="secondary" onClick={signOut}><LogOut size={16}/> Sign out</button></div><form className="productForm" onSubmit={saveProduct}><h3>{editing?"Edit product":"New product"}</h3><input required placeholder="Product name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/><textarea placeholder="Short description" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/><div className="formRow"><input required type="number" min="0" placeholder="Price in PKR" value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.slice(1).map(c=><option key={c}>{c}</option>)}</select></div><input placeholder="Barcode (optional)" value={form.barcode} onChange={e=>setForm({...form,barcode:e.target.value})}/><label className="upload"><Camera size={18}/> Choose product photo<input type="file" accept="image/*" onChange={e=>setPhoto(e.target.files?.[0]||null)}/></label><button className="primary" disabled={saving}>{saving?"Saving…":"Save product"}</button>{editing&&<button type="button" className="secondary" onClick={()=>startEdit()}>Cancel edit</button>}</form><h3>Manage products</h3><div className="manageList">{products.map(p=><div key={p.id}><span>{p.name}<small>{money(p.price)}</small></span><button onClick={()=>startEdit(p)}><Pencil size={16}/></button><button onClick={()=>removeProduct(p.id)}><Trash2 size={16}/></button></div>)}</div></>:<p>Your account is not assigned the admin role. Ask the project owner to grant admin access in Supabase.</p>}</div>}
      {notice&&<p className="notice">{notice}</p>}
    </section>}
    <footer><a className="logo footerLogo" href="#"><span className="logo-mark">E</span><span>Eleganza<small>WHERE STYLE MEETS ELEGANCE</small></span></a><p>Where style meets elegance.</p><small>© {new Date().getFullYear()} Eleganza. All rights reserved.</small></footer>
  </main>;
}