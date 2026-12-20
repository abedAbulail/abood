"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { createRealtimeClient, type SealedLiveQuery } from "@neon/realtime/client";
import { Activity, ArrowDownToLine, ArrowUpRight, BarChart3, Check, ChevronRight, ExternalLink, Eye, LayoutDashboard, LoaderCircle, LogOut, Mail, MessageSquare, Monitor, RefreshCw, Search, ShieldCheck, Smartphone, Sparkles, Star, Users, X } from "lucide-react";
import { authClient } from "@/lib/auth-client";

type Message = { id:string; name:string; email:string; subject:string; message:string; locale:string; is_read:boolean; created_at:string };
type Rating = { id:string; score:number; comment:string; locale:string; created_at:string };
type Visitor = { id:string; visitor:string; device:string; locale:string; referrer:string; created_at:string };
type AboutVisitor = { id:string; name:string; locale:string; question_answers:{questionId:number;question:string;selected:string;correct:string;isCorrect:boolean}[]; would_you_rather_answers:{questionId:number;chosen:string;myChoice:string;matched:boolean}[]; similarity:number|null; hire_clicks:number; compliment_clicks:number; page_visits:number; created_at:string; updated_at:string };
type DashboardData = {
  totals: { visits:number; visitors:number; downloads:number; messages:number; unread:number; rating:number|null; ratings:number };
  days:{ day:string; visits:number; downloads:number }[]; visitors:Visitor[]; messages:Message[]; ratings:Rating[]; aboutVisitors:AboutVisitor[];
  devices:{device:string; count:number}[]; aiEnabled:boolean;
};
type Tab = "overview"|"messages"|"visitors"|"ratings"|"about";
const tabs = [{id:"overview",label:"Overview",icon:LayoutDashboard},{id:"messages",label:"Messages",icon:Mail},{id:"visitors",label:"Visitors",icon:Users},{id:"ratings",label:"Ratings",icon:Star},{id:"about",label:"About activity",icon:Sparkles}] as const;
function date(value:string) { return new Intl.DateTimeFormat("en",{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit"}).format(new Date(value)); }
function Stars({ score }: { score:number }) { return <span className="display-stars" aria-label={`${score} out of 5 stars`}>{[1,2,3,4,5].map(n=><Star key={n} size={13} fill={n<=score ? "currentColor" : "none"} style={{opacity:n<=score?1:.3}}/>)}</span>; }

export function Dashboard() {
  const [tab,setTab] = useState<Tab>("overview");
  const [data,setData] = useState<DashboardData|null>(null);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState("");
  const [live,setLive] = useState("Connecting…");
  const [search,setSearch] = useState("");
  const [filter,setFilter] = useState("all");
  const [selected,setSelected] = useState<Message|null>(null);
  const [insights,setInsights] = useState("");
  const [insightsPending,setInsightsPending] = useState(false);
  const [updated,setUpdated] = useState("");
  const messageDialog = useRef<HTMLDialogElement>(null);
  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/dashboard",{cache:"no-store"});
      if (response.status === 401) { window.location.assign("/admin/login"); return; }
      if (!response.ok) throw new Error("Could not load your dashboard. Please try again.");
      setData(await response.json());setError("");setUpdated(new Date().toLocaleTimeString("en",{hour:"2-digit",minute:"2-digit"}));
    } catch(e) {setError(e instanceof Error?e.message:"Unable to connect");}
    finally {setLoading(false);}
  },[]);

  useEffect(()=>{
    load();
    let disposed=false;
    let close=()=>{};
    async function connect() {
      try {
        const getSealed=async()=>{
          const response=await fetch("/api/admin/live",{cache:"no-store"});
          if (response.status === 401) {window.location.assign("/admin/login"); throw new Error("Signed out");}
          if (!response.ok) throw new Error("Live updates unavailable");
          return await response.json() as {sealed:SealedLiveQuery<{id:string;version:string}>;url:string};
        };
        const initial=await getSealed();
        if(disposed)return;
        const client=createRealtimeClient({url:initial.url});
        const subscription=client.subscribe(initial.sealed);
        let previous="";
        subscription.onChange(snapshot=>{
          if(disposed)return;
          setLive(snapshot.status==="live"?"Live updates on":snapshot.status==="error"?"Live updates paused":snapshot.status==="stale"?"Reconnecting…":"Connecting…");
          if(snapshot.data){const version=JSON.stringify(snapshot.data);if(version!==previous){previous=version;load();}}
        });
        let renewalTask:Promise<void>|null=null;
        let disconnected=false;
        const disconnect=()=>{
          if(disconnected)return;
          disconnected=true;
          subscription.unsubscribe();
          client.close();
        };
        const renewal=setInterval(()=>{
          if(disposed||renewalTask)return;
          renewalTask=(async()=>{
            try{
              const next=await getSealed();
              if(!disposed)await subscription.renew(next.sealed);
            }catch{
              if(!disposed)setLive("Live updates paused");
            }
          })().finally(()=>{renewalTask=null;});
        },60000);
        close=()=>{
          clearInterval(renewal);
          if(renewalTask)void renewalTask.finally(disconnect);
          else disconnect();
        };
      }catch{if(!disposed)setLive("Live updates unavailable");}
    }
    connect();
    return ()=>{disposed=true;close();};
  },[load]);

  useEffect(()=>{setSearch("");setFilter("all");},[tab]);
  useEffect(()=>{if(selected)messageDialog.current?.showModal();else messageDialog.current?.close();},[selected]);
  async function openMessage(message:Message) {
    setSelected(message);
    if(!message.is_read){try{const response=await fetch(`/api/admin/messages/${message.id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({is_read:true})});if(!response.ok)throw new Error();load();}catch{setError("Couldn't mark the message as read. Please refresh and try again.");}}
  }
  async function markUnread(message:Message) {
    try {const response=await fetch(`/api/admin/messages/${message.id}`,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({is_read:false})});if(!response.ok)throw new Error();setSelected(null);load();}catch{setError("Couldn't update the message.");}
  }
  async function generateInsights(){
    setInsightsPending(true);
    try{const response=await fetch("/api/admin/insights",{method:"POST"});const result=await response.json();if(!response.ok)throw new Error(result.error);setInsights(result.summary);}catch(e){setInsights(e instanceof Error?e.message:"Insights unavailable.");}finally{setInsightsPending(false);}
  }
  const totals=data?.totals;
  const messageList=data?.messages.filter(m=>(filter!=="unread"||!m.is_read)&&`${m.name} ${m.email} ${m.subject} ${m.message}`.toLowerCase().includes(search.toLowerCase()))||[];
  const visitorList=data?.visitors.filter(v=>`${v.visitor} ${v.device} ${v.locale} ${v.referrer}`.toLowerCase().includes(search.toLowerCase()))||[];
  const ratingsList=data?.ratings.filter(r=>(filter==="all"||r.score===Number(filter))&&r.comment.toLowerCase().includes(search.toLowerCase()))||[];
  const aboutList=data?.aboutVisitors.filter(v=>`${v.name} ${v.locale} ${JSON.stringify(v.question_answers)} ${JSON.stringify(v.would_you_rather_answers)}`.toLowerCase().includes(search.toLowerCase()))||[];
  const chartMax=Math.max(1,...(data?.days.map(day=>day.visits)||[]));
  const desktopAngle=totals?.visits ? (data!.devices.find(d=>d.device==="desktop")?.count||0)/totals.visits*360 : 0;
  const mobileAngle=totals?.visits ? desktopAngle+(data!.devices.find(d=>d.device==="mobile")?.count||0)/totals.visits*360 : 0;
  useEffect(()=>{
    const donut=document.querySelector<HTMLElement>(".device-donut");
    if(donut)donut.style.background=totals?.visits?`conic-gradient(#d6b68a 0deg ${desktopAngle}deg,#819475 ${desktopAngle}deg ${mobileAngle}deg,#4b5544 ${mobileAngle}deg 360deg)`:"#303a25";
  },[data,tab,desktopAngle,mobileAngle,totals?.visits]);
  return <div className="admin-shell" dir="ltr"><aside className="admin-sidebar"><Link href="/en" className="wordmark">AA<span>.</span><span className="wordmark-note">PRIVATE<br/>WORKSPACE</span></Link><p className="sidebar-label">YOUR PORTFOLIO</p><nav aria-label="Dashboard navigation">{tabs.map(item=><button key={item.id} className={tab===item.id?"active":""} onClick={()=>setTab(item.id)}><item.icon size={17}/><span>{item.label}</span>{item.id==="messages"&&Boolean(totals?.unread)&&<b>{totals?.unread}</b>}</button>)}</nav><div className="sidebar-bottom"><Link href="/en" target="_blank">View portfolio<ExternalLink size={14}/></Link><div className="admin-account"><span className="account-avatar">AA</span><div><strong>Abdulrahman</strong><span>Administrator</span></div><button aria-label="Sign out" onClick={async()=>{await authClient.signOut();window.location.assign("/admin/login");}}><LogOut size={16}/></button></div></div></aside><div className="admin-main"><header className="admin-topbar"><div className="breadcrumb">Workspace<ChevronRight size={13}/><span>{tabs.find(t=>t.id===tab)?.label}</span></div><div className={`live-status ${live==="Live updates on"?"connected":""}`}><span className="status-dot"/>{live}</div></header><main className="admin-content"><div className="admin-page-heading"><div><p className="section-label">PORTFOLIO ANALYTICS</p><h1>{tab==="overview"?"A little perspective.":tab==="messages"?"Your conversations.":tab==="visitors"?"The people stopping by.":tab==="about"?"Who explored your About page.":"A little honest feedback."}</h1><p>{tab==="overview"?"See how people are connecting with your work.":tab==="messages"?"Project ideas, questions, and your next collaboration.":tab==="visitors"?"Anonymous visitor sessions. No personal identities or IP addresses stored.":tab==="about"?"Names are optional. Answers and activity are private to this dashboard.":"Private ratings and thoughtful notes from your visitors."}</p></div><button className="admin-refresh" onClick={()=>{setLoading(true);load();}} disabled={loading}><RefreshCw size={14} className={loading?"spin":""}/> Refresh</button></div>{error&&<div className="admin-error" role="alert">{error}</div>}{loading&&!data?<div className="admin-loading"><LoaderCircle className="spin" size={25}/>Loading your workspace…</div>:data&&<>
      <div className="stats-grid">{[
        {label:"Unique visitors",value:totals!.visitors,icon:Users,note:`${totals!.visits} sessions · all time`},
        {label:"CV downloads",value:totals!.downloads,icon:ArrowDownToLine,note:"Successful download requests"},
        {label:"Messages",value:totals!.messages,icon:Mail,note:`${totals!.unread} unread messages`},
        {label:"Average rating",value:totals!.rating?`${totals!.rating} / 5`:"—",icon:Star,note:`${totals!.ratings} private ratings`}
      ].map(item=><article className="stat-card" key={item.label}><div><span>{item.label}</span><item.icon size={17}/></div><strong>{item.value}</strong><small>{item.note}</small></article>)}</div>
      {tab==="overview"&&<><div className="dashboard-row"><section className="admin-panel chart-panel"><div className="panel-heading"><div><h2>Traffic, at a glance</h2><p>Visitor sessions in the last 14 days · UTC</p></div><span className="chart-legend"><i/> Visits</span></div><div className="bar-chart" role="img" aria-label={`Visits over the last fourteen days: ${data.days.map(d=>`${d.day}: ${d.visits}`).join(", ")}`}><div className="chart-guides"><span>{chartMax}</span><span>{Math.round(chartMax/2)}</span><span>0</span></div><div className="chart-bars">{data.days.map((day,i)=><div className="chart-bar-column" key={day.day}><div className="chart-bar-track"><div className={`chart-bar ${i===data.days.length-1?"today":""}`} style={{height:`${Math.max(day.visits?4:0,(day.visits/chartMax)*100)}%`}} title={`${day.day}: ${day.visits} visits`}/></div><span>{i%3===0||i===data.days.length-1?day.day:""}</span></div>)}</div></div></section><section className="admin-panel device-panel"><div className="panel-heading"><div><h2>How they visit</h2><p>Visitor sessions by device</p></div><Monitor size={17}/></div><div className="device-donut"><span><strong>{totals!.visits}</strong><small>SESSIONS</small></span></div><div className="device-breakdown">{["desktop","mobile","tablet"].map((device,i)=>{const count=data.devices.find(d=>d.device===device)?.count||0;return <div key={device}><span><i style={{background:["#d6b68a","#819475","#4b5544"][i]}}/>{device}</span><strong>{totals!.visits?Math.round(count/totals!.visits*100):0}% <small>({count})</small></strong></div>;})}</div></section></div><div className="dashboard-row lower-dashboard"><section className="admin-panel"><div className="panel-heading"><div><h2>Latest messages <span className="small-count">{totals!.unread} unread</span></h2><p>A good conversation starts here.</p></div><button className="subtle-button" onClick={()=>setTab("messages")}>View all<ArrowUpRight size={14}/></button></div>{data.messages.length?<div className="recent-messages">{data.messages.slice(0,4).map(message=><button key={message.id} onClick={()=>openMessage(message)}><span className="sender-avatar">{message.name.slice(0,1).toUpperCase()}</span><span><strong>{message.name}{!message.is_read&&<i/>}</strong><span>{message.subject}</span></span><small>{new Date(message.created_at).toLocaleDateString("en",{month:"short",day:"numeric"})}</small><ChevronRight size={14}/></button>)}</div>:<Empty icon={Mail} title="A quiet inbox, for now." text="Messages sent through your portfolio will appear here."/>}</section><section className="admin-panel insights-panel"><div className="panel-heading"><div><h2><Sparkles size={16}/> A fresh perspective</h2><p>AI insights from aggregate analytics</p></div></div><p>{insights|| (data.aiEnabled?"Turn your portfolio's activity into practical next steps.":"Your analytics are ready. AI insights can be enabled after upgrading your Neon plan and adding gateway credits.")}</p><button className="button button-outline" disabled={!data.aiEnabled||insightsPending} onClick={generateInsights}>{insightsPending?"Thinking…":data.aiEnabled?"Generate insights":"Available after Neon upgrade"}<Sparkles size={14}/></button><span className="insights-privacy"><ShieldCheck size={12}/> Only aggregate counts are sent to AI.</span></section></div><div className="admin-panel latest-ratings"><div className="panel-heading"><div><h2>What visitors think</h2><p>Private feedback, shared with you.</p></div><button className="subtle-button" onClick={()=>setTab("ratings")}>All ratings<ArrowUpRight size={14}/></button></div>{data.ratings.length?<div className="rating-cards">{data.ratings.slice(0,3).map(rating=><div key={rating.id}><Stars score={rating.score}/><p dir="auto">{rating.comment||"A star rating, without a note."}</p><small>{date(rating.created_at)} · {rating.locale.toUpperCase()}</small></div>)}</div>:<Empty icon={Star} title="Every perspective matters." text="Visitor ratings will appear here once submitted."/>}</div></>}
      {tab!=="overview"&&<section className="admin-panel data-panel"><div className="data-toolbar"><div className="table-search"><Search size={15}/><input placeholder={tab==="messages"?"Search messages…":tab==="visitors"?"Search visitors…":tab==="about"?"Search About activity…":"Search feedback…"} value={search} onChange={e=>setSearch(e.target.value)} aria-label="Search"/></div>{tab==="messages"&&<select aria-label="Filter messages" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All messages</option><option value="unread">Unread only</option></select>}{tab==="ratings"&&<select aria-label="Filter ratings" value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All ratings</option>{[5,4,3,2,1].map(score=><option value={score} key={score}>{score} stars</option>)}</select>}<span>{tab==="messages"?"Latest 100 messages":tab==="visitors"?"Latest 50 sessions":tab==="about"?"Latest 200 About visitors":"Latest 100 ratings"}</span></div>
      {tab==="messages"&&(messageList.length?<div className="table-scroll"><table><thead><tr><th>From</th><th>Subject</th><th>Language</th><th>Received</th><th>Status</th></tr></thead><tbody>{messageList.map(message=><tr key={message.id} onClick={()=>openMessage(message)} className={!message.is_read?"unread-row":""}><td><button className="table-message-button" onClick={e=>{e.stopPropagation();openMessage(message);}}><strong>{message.name}</strong><small>{message.email}</small></button></td><td><span dir="auto">{message.subject}</span></td><td><span className="locale-badge">{message.locale.toUpperCase()}</span></td><td className="date-cell">{date(message.created_at)}</td><td><span className={`read-badge ${message.is_read?"read":""}`}>{message.is_read?"Read":"Unread"}</span></td></tr>)}</tbody></table></div>:<Empty icon={Mail} title="No messages found." text={search?"Try another search.":"Your next conversation will appear here."}/>)}
      {tab==="visitors"&&(visitorList.length?<div className="table-scroll"><table><thead><tr><th>Anonymous visitor</th><th>Device</th><th>Language</th><th>Source</th><th>Visited</th></tr></thead><tbody>{visitorList.map(visitor=><tr key={visitor.id}><td className="visitor-id"><span className="visitor-avatar"><Users size={13}/></span>{visitor.visitor}</td><td className="capitalize">{visitor.device}</td><td><span className="locale-badge">{visitor.locale.toUpperCase()}</span></td><td>{visitor.referrer||"Direct"}</td><td className="date-cell">{date(visitor.created_at)}</td></tr>)}</tbody></table></div>:<Empty icon={Users} title="No visitors found." text={search?"Try another search.":"Sessions will appear as people visit your portfolio."}/>)}
      {tab==="ratings"&&(ratingsList.length?<div className="ratings-feed">{ratingsList.map(rating=><article key={rating.id}><div><Stars score={rating.score}/><span>{date(rating.created_at)} · {rating.locale.toUpperCase()}</span></div><p dir="auto">{rating.comment||"No written feedback."}</p></article>)}</div>:<Empty icon={Star} title="No ratings found." text="Try another filter, or check back after visitors leave feedback."/>)}
      {tab==="about"&&(aboutList.length?<div className="table-scroll"><table className="about-activity-table"><thead><tr><th>Name</th><th>Language</th><th>Quiz answers</th><th>Would you rather</th><th>Similarity</th><th>Hire clicks</th><th>Compliments</th><th>Last activity</th></tr></thead><tbody>{aboutList.map(visitor=><tr key={visitor.id}><td><strong>{visitor.name||"Anonymous"}</strong><small>{visitor.page_visits} page visits</small></td><td><span className="locale-badge">{visitor.locale.toUpperCase()}</span></td><td><details><summary>{visitor.question_answers.length} answered</summary><div className="about-answer-detail">{visitor.question_answers.length?visitor.question_answers.map((answer,index)=><article key={`${answer.questionId}-${index}`}><strong>{answer.question}</strong><span className={answer.isCorrect?"answer-correct":"answer-wrong"}>Their answer: {answer.selected}</span>{!answer.isCorrect&&<span>Correct answer: {answer.correct}</span>}</article>):<p>No quiz answers yet.</p>}</div></details></td><td><details><summary>{visitor.would_you_rather_answers.length} answered</summary><div className="about-answer-detail">{visitor.would_you_rather_answers.length?visitor.would_you_rather_answers.map((answer,index)=><article key={`${answer.questionId}-${index}`}><strong>Round {answer.questionId+1}</strong><span>Their pick: {answer.chosen}</span><span>My pick: {answer.myChoice}</span></article>):<p>No choices yet.</p>}</div></details></td><td>{visitor.similarity===null?"—":`${visitor.similarity}%`}</td><td>{visitor.hire_clicks}</td><td>{visitor.compliment_clicks}</td><td className="date-cell">{date(visitor.updated_at)}</td></tr>)}</tbody></table></div>:<Empty icon={Sparkles} title="No About activity yet." text="Names, quiz answers, match scores, and game activity will appear here."/>)}
      </section>}
      <div className="dashboard-footnote"><span>Last refreshed {updated} · Totals are all time. Charts use UTC.</span><span><ShieldCheck size={12}/>Private workspace</span></div>
      </>}
    </main></div><dialog ref={messageDialog} className="project-dialog message-dialog" onCancel={()=>setSelected(null)} onClick={e=>{if(e.target===messageDialog.current)setSelected(null);}}>{selected&&<div className="dialog-content"><button className="dialog-close icon-button" onClick={()=>setSelected(null)} aria-label="Close message"><X size={20}/></button><p className="section-label">INCOMING MESSAGE · {selected.locale.toUpperCase()}</p><h2 dir="auto">{selected.subject}</h2><div className="message-sender"><span className="sender-avatar">{selected.name.slice(0,1)}</span><div><strong dir="auto">{selected.name}</strong><a href={`mailto:${selected.email}`}>{selected.email}</a></div><time>{date(selected.created_at)}</time></div><p className="message-body" dir="auto">{selected.message}</p><div className="message-actions"><a href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`} className="button button-gold">Reply by email<ArrowUpRight size={15}/></a><button className="subtle-button" onClick={()=>markUnread(selected)}>Mark unread</button></div></div>}</dialog></div>;
}
function Empty({icon:Icon,title,text}:{icon:typeof Mail;title:string;text:string}){return <div className="empty-state"><Icon size={26} strokeWidth={1.2}/><h3>{title}</h3><p>{text}</p></div>;}
