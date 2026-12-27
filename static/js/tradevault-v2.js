import React,{useState,useEffect} from "https://esm.sh/react@18.3.1";
import{createRoot}from"https://esm.sh/react-dom@18.3.1/client";
import{createClient}from"https://esm.sh/@supabase/supabase-js@2.49.1";
const h=React.createElement;
const cfg=window.TRADEVAULT_CONFIG||{};
const supabase=cfg.url&&cfg.anonKey?createClient(cfg.url,cfg.anonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:"pkce"}}):null;
const paths={login:"/login",register:"/register",forgot:"/forgot-password",reset:"/reset-password"};
function Brand(){return h("a",{className:"tv-brand",href:"/"},h("span",{className:"tv-mark"},h("span",null,"T")),h("span",null,"TRADEVAULT"))}
function Button({children,...props}){return h("button",{className:"tv-btn tv-btn-gold",...props},children)}
function Landing(){return h("div",{className:"tv-site"},h("nav",{className:"tv-nav"},h(Brand),h("div",{className:"tv-navlinks"},h("a",{href:"#platform"},"Platform"),h("a",{href:"#features"},"Features"),h("a",{href:"#about"},"About")),h("div",{className:"tv-navactions"},h("a",{className:"tv-btn tv-btn-ghost",href:"/login"},"Log in"),h("a",{className:"tv-btn tv-btn-gold",href:"/register"},"Get started ↗"))),h("main",null,h("section",{className:"tv-hero",id:"platform"},h("div",null,h("div",{className:"tv-eyebrow"},"THE TRADER'S PRIVATE LEDGER"),h("h1",null,"Trade with",h("br"),h("em",null,"clarity.")," Grow with",h("br"),"discipline."),h("p",{className:"tv-lead"},"A refined trading journal built to help you record every decision, understand your performance, and develop consistency over time."),h("div",{className:"tv-heroactions"},h("a",{className:"tv-btn tv-btn-gold",href:"/register"},"Start your journal ↗"),h("a",{className:"tv-btn tv-btn-ghost",href:"/login"},"Access your account")),h("div",{className:"tv-proof"},h("div",null,h("strong",null,"01"),"Record every trade"),h("div",null,h("strong",null,"02"),"Review your edge"),h("div",null,h("strong",null,"03"),"Build consistency"))),h("div",{className:"tv-preview"},h("div",{className:"tv-glow"}),h("div",{className:"tv-dash"},h("div",{className:"tv-dashhead"},h("span",null,h("i",{className:"tv-dot"}),"PERFORMANCE OVERVIEW"),h("span",null,"TRADEVAULT / 01")),h("div",{style:{paddingTop:22}},h("div",{className:"tv-dashlabel"},"Cumulative performance"),h("div",{className:"tv-pnl"},"+12.84%"),h("span",{className:"tv-up"},"↗ Illustrative dashboard preview"),h("div",{className:"tv-stats"},...[[ "WIN RATE","68.4%" ],["TRADES","124"],["PROFIT FACTOR","2.16"]].map(x=>h("div",{className:"tv-stat",key:x[0]},h("span",{className:"tv-dashlabel"},x[0]),h("b",null,x[1])))),h("div",{className:"tv-dashlabel"},"EQUITY CURVE"),h("div",{className:"tv-chart"},h("svg",{viewBox:"0 0 520 150",preserveAspectRatio:"none"},h("defs",null,h("linearGradient",{id:"fill",x1:"0",x2:"0",y1:"0",y2:"1"},h("stop",{offset:"0%",stopColor:"#c7a66a",stopOpacity:".28"}),h("stop",{offset:"100%",stopColor:"#c7a66a",stopOpacity:"0"}))),h("path",{d:"M0 126 C35 118 42 129 75 105 S120 113 150 89 S196 101 224 75 S264 86 300 58 S344 70 375 44 S420 52 448 23 S490 33 520 8 L520 150 L0 150Z",fill:"url(#fill)"}),h("path",{d:"M0 126 C35 118 42 129 75 105 S120 113 150 89 S196 101 224 75 S264 86 300 58 S344 70 375 44 S420 52 448 23 S490 33 520 8",fill:"none",stroke:"#d6b77c",strokeWidth:"2.5",strokeLinecap:"round"}))))))),h("section",{className:"tv-featurewrap",id:"features"},h("div",{className:"tv-sectionhead"},h("div",{className:"tv-eyebrow",style:{justifyContent:"center"}},"A BETTER TRADING ROUTINE"),h("h2",null,"Your process deserves a system."),h("p",null,"Everything you need to document, review, and refine your trading — in one focused workspace.")),h("div",{className:"tv-features"},...[[ "◫","Trade journal","Capture entries, exits, risk, setups, and the reasoning behind every position." ],["⌁","Performance analytics","See your win rate, profit factor, equity curve, and results across time."],["▦","Trading calendar","Understand your trading rhythm with a clear day-by-day performance view."],["◎","Screenshot records","Keep visual evidence alongside each trade with secure screenshot storage."],["◇","Risk awareness","Track risk, outcomes, and recurring patterns before they become habits."],["⌂","Private workspace","Your journal stays tied to your account with secure sign-in and protected data."]].map(x=>h("article",{className:"tv-feature",key:x[1]},h("div",{className:"tv-featureicon"},x[0]),h("h3",null,x[1]),h("p",null,x[2]))))),h("section",{className:"tv-cta",id:"about"},h("div",{className:"tv-eyebrow",style:{justifyContent:"center"}},"THE NEXT TRADE STARTS WITH THE LAST REVIEW"),h("h2",null,"Make every trade count."),h("p",null,"Build a record. Find your patterns. Improve your process."),h("a",{className:"tv-btn tv-btn-gold",href:"/register"},"Create your TradeVault ↗"))),h("footer",{className:"tv-footer"},"TRADEVAULT  ·  A PRIVATE TRADING JOURNAL  ·  © ",new Date().getFullYear()))}
function AuthPage({page}){const[busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[error,setError]=useState(""),[email,setEmail]=useState(""),[password,setPassword]=useState(""),[confirm,setConfirm]=useState(""),[resetReady,setResetReady]=useState(false);
const show=(msg)=>{setNotice(msg);setError("")},fail=(msg)=>{setError(msg);setNotice("")};
async function bridge(session){const res=await fetch("/auth/session",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({access_token:session.access_token,refresh_token:session.refresh_token})});const data=await res.json();if(!res.ok)throw new Error(data.error||"Could not start your session.");window.location.assign(data.redirect||"/dashboard")}
useEffect(()=>{
 if(!supabase){fail("Supabase public configuration is missing. Add SUPABASE_ANON_KEY to your Render environment.");return}
 let active=true;
 const authListener=supabase.auth.onAuthStateChange((event,session)=>{
  if(!active||page!=="reset")return;
  if((event==="PASSWORD_RECOVERY"||event==="SIGNED_IN")&&session){setResetReady(true);show("Secure reset link verified. Choose a new password.");}
 });
 async function prepareReset(){
  const query=new URLSearchParams(window.location.search);
  const hash=new URLSearchParams(window.location.hash.replace(/^#/,""));
  const tokenHash=query.get("token_hash");
  const tokenType=query.get("type");
  const linkError=(query.get("error_description")||hash.get("error_description")||query.get("error")||hash.get("error")||"").replace(/\+/g," ");
  if(linkError){fail(linkError||"This reset link is invalid or expired. Request a new one.");return}
  try{
   if(tokenHash){
    if(tokenType!=="recovery")throw new Error("This is not a password recovery link. Request a new one.");
    const{error}=await supabase.auth.verifyOtp({token_hash:tokenHash,type:"recovery"});
    if(error)throw error;
   }
   // Supabase Auth processes PKCE codes and implicit recovery tokens from the
   // URL during initialization. Token-hash links are verified above.
   const{data,error}=await supabase.auth.getSession();
   if(error)throw error;
   if(!active)return;
   if(data.session){
    setResetReady(true);
    show("Secure reset link verified. Choose a new password.");
    history.replaceState(null,"",window.location.pathname);
   }else{
    fail("Reset link not found or expired. Request a fresh link.");
   }
  }catch(e){if(active)fail(e.message||"This reset link is invalid or expired. Request a new one.");}
 }
 if(page==="reset")prepareReset();
 if(page==="callback"){supabase.auth.getSession().then(async({data,error})=>{if(error||!data.session){fail("Email confirmation could not be completed. Open the latest confirmation email again.");return}try{await bridge(data.session)}catch(e){fail(e.message)}})}
 return()=>{active=false;if(authListener&&authListener.data&&authListener.data.subscription)authListener.data.subscription.unsubscribe()};
},[page]);
async function submit(e){e.preventDefault();setBusy(true);setError("");setNotice("");try{if(!supabase)throw new Error("Supabase is not configured on this deployment.");
if(page==="login"){const{data,error}=await supabase.auth.signInWithPassword({email,password});if(error)throw error;if(!data.session)throw new Error("Sign in did not return a session.");await bridge(data.session)}
else if(page==="register"){if(password.length<8)throw new Error("Use at least 8 characters for your password.");if(password!==confirm)throw new Error("Your passwords do not match.");const{data,error}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+"/auth/callback"}});if(error)throw error;if(data.session){await bridge(data.session)}else show("Account created. Check your inbox and click the confirmation link before signing in.")}
else if(page==="forgot"){
 if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error("Enter a valid email address.");
 const{error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:window.location.origin+"/reset-password"});
 if(error)throw error;
 show("Password reset email sent. Check your inbox and spam folder.");
 setEmail("");
}
else if(page==="reset"){
 if(!resetReady)throw new Error("Verify a valid reset link before changing your password.");
 if(password.length<8)throw new Error("Use at least 8 characters for your password.");
 if(password!==confirm)throw new Error("Your passwords do not match.");
 const{error}=await supabase.auth.updateUser({password});
 if(error)throw error;
 await supabase.auth.signOut();
 setPassword("");
 setConfirm("");
 setResetReady(false);
 show("Password updated successfully. You can now sign in with your new password.");
}}
catch(e){fail(e.message||"Something went wrong. Please try again.")}finally{setBusy(false)}}
const titles={login:["Welcome back","Sign in to continue to your trading journal."],register:["Create your account","Start building a clearer record of your trading."],forgot:["Reset your password","We'll send a secure link to your registered email."],reset:["Choose a new password","Create a new password for your TradeVault account."],callback:["Confirming your email","Please wait while we securely verify your account."]};
const title=titles[page]||titles.login;
return h("div",{className:"tv-authwrap"},h("aside",{className:"tv-authvisual"},h(Brand),h("div",null,h("div",{className:"tv-eyebrow"},"A MORE DISCIPLINED APPROACH"),h("h2",null,"A clear record. A stronger process."),h("p",null,"Keep your trading decisions organised, review your performance honestly, and build consistency one session at a time.")),h("p",null,"TRADEVAULT  ·  YOUR PRIVATE TRADING JOURNAL")),h("main",{className:"tv-authpanel"},h("section",{className:"tv-authcard"},h("div",{className:"tv-mobilebrand"},h(Brand)),h("div",{className:"tv-eyebrow"},"TRADEVAULT ACCOUNT"),h("h1",null,title[0]),h("p",{className:"tv-authsubtitle"},title[1]),error?h("div",{className:"tv-alert error",role:"alert"},error):null,notice?h("div",{className:"tv-alert",role:"status"},notice):null,page==="callback"?h("div",{className:"tv-alert"},"Verifying your confirmation link…"):page==="reset"&&!notice&&!error?h("p",{className:"tv-authsubtitle"},"Checking your secure reset link…"):null,page!=="callback"?h("form",{onSubmit:submit},(page==="login"||page==="register"||page==="forgot")?h("div",{className:"tv-field"},h("label",{htmlFor:"email"},"EMAIL ADDRESS"),h("input",{id:"email",type:"email",autoComplete:"email",required:true,value:email,onChange:e=>setEmail(e.target.value),placeholder:"you@example.com"})):null,(page==="login"||page==="register"||page==="reset")?h("div",{className:"tv-field"},h("label",{htmlFor:"password"},page==="login"?"PASSWORD":"NEW PASSWORD"),h("input",{id:"password",type:"password",autoComplete:page==="login"?"current-password":"new-password",required:true,minLength:8,value:password,onChange:e=>setPassword(e.target.value),placeholder:"At least 8 characters"})):null,(page==="register"||page==="reset")?h("div",{className:"tv-field"},h("label",{htmlFor:"confirm"},"CONFIRM PASSWORD"),h("input",{id:"confirm",type:"password",autoComplete:"new-password",required:true,minLength:8,value:confirm,onChange:e=>setConfirm(e.target.value),placeholder:"Enter it again"})):null,page==="login"?h("div",{className:"tv-authlinks"},h("a",{className:"tv-mutedlink",href:"/forgot-password"},"Forgot password?")):null,h(Button,{type:"submit",disabled:busy||(page==="reset"&&!resetReady)},busy?"Please wait…":({login:"Sign in",register:"Create account",forgot:"Send reset link",reset:"Update password"}[page]||"Continue"))):null,h("p",{className:"tv-authfoot"},page==="login"?h(React.Fragment,null,"New to TradeVault? ",h("a",{href:"/register"},"Create an account")):page==="register"?h(React.Fragment,null,"Already have an account? ",h("a",{href:"/login"},"Sign in")):page==="reset"?h(React.Fragment,null,"Need a new reset link? ",h("a",{href:"/forgot-password"},"Request another")):page==="forgot"?h(React.Fragment,null,"Remembered it? ",h("a",{href:"/login"},"Back to sign in")):h("a",{href:"/login"},"Continue to sign in")),h("a",{href:"/",className:"tv-back"},"← Back to TradeVault home"))))}
const root=document.getElementById("tradevault-root");if(root){const page=root.dataset.page;if(page==="home")createRoot(root).render(h(Landing));else createRoot(root).render(h(AuthPage,{page}))}