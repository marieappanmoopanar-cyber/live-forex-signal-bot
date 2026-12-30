const $ = id => document.getElementById(id);
let timer = null, candles = [], chartCandles = [], log = [], lastLoggedBar = "", busy = false;
const tfName = () => ({60:"M1",300:"M5",900:"M15",1800:"M30",3600:"H1"})[$("tf").value] || "M1";
const intervalName = () => ({60:"1min",300:"5min",900:"15min",1800:"30min",3600:"1h"})[$("tf").value];
function status(t){ $("status").textContent = t; }
function emaArr(a,n){ const k=2/(n+1), out=[]; a.forEach((v,i)=>out.push(i===0?v:v*k+out[i-1]*(1-k))); return out; }
function rsi(a,n=14){ if(a.length<n+1)return null; let up=0,dn=0; for(let i=a.length-n;i<a.length;i++){const d=a[i]-a[i-1];if(d>0)up+=d;else dn-=d;} if(dn===0)return 100; return 100-100/(1+up/dn); }
function analyze(cs){
 const c=cs.slice().sort((a,b)=>a.time-b.time), cl=c.map(x=>+x.close), last=c[c.length-1], prev=c[c.length-2];
 const e9=emaArr(cl,9),e21=emaArr(cl,21),e12=emaArr(cl,12),e26=emaArr(cl,26),mac=e12.map((v,i)=>v-e26[i]),macSig=emaArr(mac,9);
 const rv=rsi(cl),up=e9.at(-1)>e21.at(-1),macUp=mac.at(-1)>macSig.at(-1),mom=cl.at(-1)>cl.at(-4);
 const body=Math.abs(last.close-last.open),range=Math.max(last.high-last.low,1e-10),bull=last.close>last.open,bear=last.close<last.open;
 const bullish=bull&&body/range>.45&&last.close>prev.close, bearish=bear&&body/range>.45&&last.close<prev.close;
 const recent=c.slice(-20),hi=Math.max(...recent.map(x=>x.high)),lo=Math.min(...recent.map(x=>x.low));
 const avgRange=recent.reduce((s,x)=>s+(x.high-x.low),0)/recent.length;
 const flat=Math.abs(e9.at(-1)-e21.at(-1))<avgRange*.12 && (hi-lo)/Math.max(last.close,1e-9)<.0025;
 const prior=c.slice(-6,-1),breakoutUp=prior.length===5&&last.close>Math.max(...prior.map(x=>x.high)),breakoutDn=prior.length===5&&last.close<Math.min(...prior.map(x=>x.low));
 let call=0,put=0;
 if(up)call+=2;else put+=2;
 if(rv!==null){if(rv>50&&rv<70)call++;else if(rv<50&&rv>30)put++;}
 if(macUp)call++;else put++;
 if(mom)call++;else put++;
 if(bullish)call+=2;if(bearish)put+=2;
 if(breakoutUp)call++;if(breakoutDn)put++;
 const total=call+put,score=Math.round(100*Math.max(call,put)/Math.max(total,1));
 let sig="NO TRADE",why="Indicators are mixed or the latest closed candle has not confirmed a direction.";
 if(c.length<40)why="Need at least 40 completed candles before issuing a signal.";
 else if(flat)why="Sideways/consolidating market detected; avoid entries.";
 else if(score>=75&&call>=6&&bullish){sig="CALL";why="Bullish trend and momentum with a confirmed bullish closed candle.";}
 else if(score>=75&&put>=6&&bearish){sig="PUT";why="Bearish trend and momentum with a confirmed bearish closed candle.";}
 return {sig,why,score,rv,macUp,mom,up,flat,hi,lo,bullish,bearish,breakoutUp,breakoutDn,last};
}
function metric(name,val,cls=""){return `<div class="metric"><span>${name}</span><b class="${cls}">${val}</b></div>`;}
function formatTime(sec){return new Date(sec*1000).toLocaleString([], {hour:"2-digit",minute:"2-digit",second:"2-digit",day:"2-digit",month:"short"});}
function render(closed, allForChart, liveBar){
 candles=closed; chartCandles=allForChart;
 const a=analyze(closed), lastClosed=a.last;
 $("signal").textContent=a.sig; $("signal").className=a.sig.toLowerCase(); $("reason").textContent=a.why;
 $("sAsset").textContent=$("asset").selectedOptions[0].text; $("sTf").textContent=tfName();
 $("score").textContent=a.score+" / 100"; $("meter").style.width=a.score+"%";
 $("entryNote").textContent=`Signal uses closed candle ${formatTime(lastClosed.time)}. Alignment score is not a probability or win rate.`;
 $("liveInfo").textContent=liveBar ? `LIVE FORMING CANDLE · ${formatTime(liveBar.time)} · ${liveBar.close.toFixed(5)} (chart only; excluded from signal)` : `LATEST CLOSED CANDLE · ${formatTime(lastClosed.time)} · ${lastClosed.close.toFixed(5)} (provider did not return a forming candle)`;
 $("metrics").innerHTML=[
 metric("EMA 9 / EMA 21",a.up?"BULLISH":"BEARISH",a.up?"good":"bad"),
 metric("RSI (14)",a.rv===null?"Need data":a.rv.toFixed(1),a.rv>50?"good":a.rv<50?"bad":"warn"),
 metric("MACD",a.macUp?"BULLISH":"BEARISH",a.macUp?"good":"bad"),
 metric("PRICE MOMENTUM",a.mom?"UP":"DOWN",a.mom?"good":"bad"),
 metric("SUPPORT / RESISTANCE",a.lo.toFixed(5)+" / "+a.hi.toFixed(5)),
 metric("MARKET CONDITION",a.flat?"SIDEWAYS":"MOVING",a.flat?"warn":"good"),
 metric("CANDLE CONFIRMATION",a.bullish?"BULLISH":a.bearish?"BEARISH":"NONE",a.bullish?"good":a.bearish?"bad":"warn"),
 metric("BREAKOUT CHECK",a.breakoutUp?"UP":a.breakoutDn?"DOWN":"NONE",a.breakoutUp?"good":a.breakoutDn?"bad":"warn")
 ].join("");
 drawChart(allForChart);
 // Record only once for each newly closed candle; old entries are historical, not current instructions.
 const barKey=`${$("asset").value}|${$("tf").value}|${lastClosed.time}`;
 if(barKey!==lastLoggedBar){lastLoggedBar=barKey;if(a.sig!=="NO TRADE"){log.unshift({time:formatTime(lastClosed.time),asset:$("asset").value,sig:a.sig,score:a.score});log=log.slice(0,25);}renderLog();}
}
function renderLog(){ $("history").innerHTML=log.length?log.map(x=>`<div><span>${x.time} · ${x.asset}</span><b class="${x.sig==="CALL"?"good":"bad"}">${x.sig} · ${x.score}/100</b></div>`).join(""):"No confirmed CALL/PUT signals recorded in this session."; }
function drawChart(c){
 const cv=$("chart"),ctx=cv.getContext("2d"),w=cv.width,h=cv.height;ctx.clearRect(0,0,w,h);
 ctx.strokeStyle="#202846";ctx.lineWidth=1;for(let i=1;i<5;i++){const y=i*h/5;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
 const data=c.slice(-45);if(!data.length)return;
 let min=Math.min(...data.map(x=>x.low)),max=Math.max(...data.map(x=>x.high)),pad=(max-min)*.12||.0001;min-=pad;max+=pad;const step=w/data.length;
 data.forEach((x,i)=>{const xx=i*step+step*.5,yo=h-(x.open-min)/(max-min)*h,yc=h-(x.close-min)/(max-min)*h,yh=h-(x.high-min)/(max-min)*h,yl=h-(x.low-min)/(max-min)*h;ctx.strokeStyle=x.close>=x.open?"#28d99a":"#ff6375";ctx.fillStyle=ctx.strokeStyle;ctx.beginPath();ctx.moveTo(xx,yh);ctx.lineTo(xx,yl);ctx.stroke();const bh=Math.max(2,Math.abs(yc-yo));ctx.fillRect(xx-step*.28,Math.min(yo,yc),step*.56,bh);});
}
function parseProviderTime(value){
 // The request explicitly asks Twelve Data for UTC timestamps. Append Z only when no zone is present.
 const s=String(value);const hasZone=/([zZ]|[+-]\d{2}:?\d{2})$/.test(s);const ms=Date.parse(hasZone?s:s.replace(" ","T")+"Z");return ms/1000;
}
async function fetchCandles(){
 if(busy)return;const key=$("apiKey").value.trim();if(!key){status("Add your Twelve Data API key first.");return;}
 busy=true;const sym=$("asset").value,tf=Number($("tf").value),seconds=tf;status("Requesting EUR/USD candles from Twelve Data…");
 try{
  const params=new URLSearchParams({symbol:sym,interval:intervalName(),outputsize:"200",order:"ASC",timezone:"UTC",apikey:key});
  const r=await fetch(`https://api.twelvedata.com/time_series?${params}`,{headers:{Accept:"application/json"}});
  if(!r.ok)throw new Error(`Data provider returned HTTP ${r.status}`);
  const j=await r.json();if(j.status==="error"||j.code)throw new Error(j.message||"Twelve Data API error");
  if(!Array.isArray(j.values)||j.values.length<2)throw new Error("No candle values received. Check API access, pair and timeframe.");
  const normalized=j.values.map(x=>({time:parseProviderTime(x.datetime),open:Number(x.open),high:Number(x.high),low:Number(x.low),close:Number(x.close)}))
   .filter(x=>[x.time,x.open,x.high,x.low,x.close].every(Number.isFinite)).sort((a,b)=>a.time-b.time);
  const unique=[...new Map(normalized.map(x=>[x.time,x])).values()];
  const now=Math.floor(Date.now()/1000),closed=unique.filter(x=>x.time+seconds<=now),live=unique.filter(x=>x.time<=now&&x.time+seconds>now).at(-1)||null;
  if(closed.length<40)throw new Error(`Only ${closed.length} completed candles received; at least 40 are needed.`);
  const chartBars=live?[...closed,live]:closed;
  render(closed,chartBars,live);
  status(`Twelve Data · ${sym} · ${tfName()} · ${closed.length} closed candles · updated ${new Date().toLocaleTimeString()}. Feed may differ from TradingView.`);
 }catch(e){status("Connection error: "+e.message+". Direct browser access may be blocked by CORS; a secure server-side proxy would then be needed.");}
 finally{busy=false;}
}
function restart(){if(timer)clearInterval(timer);const ms=Number($("refresh").value);if(ms)timer=setInterval(fetchCandles,ms);}
$("connect").onclick=()=>{fetchCandles();restart();};
$("save").onclick=()=>{localStorage.setItem("fx_key",$("apiKey").value);localStorage.setItem("fx_asset",$("asset").value);localStorage.setItem("fx_tf",$("tf").value);localStorage.setItem("fx_refresh",$("refresh").value);status("Settings saved in this browser on this device.");};
$("clear").onclick=()=>{log=[];renderLog();};
["asset","tf"].forEach(id=>$(id).onchange=()=>{lastLoggedBar="";if(candles.length)fetchCandles();});
$("refresh").onchange=restart;
$("apiKey").value=localStorage.getItem("fx_key")||localStorage.getItem("otc_key")||"";
$("asset").value=localStorage.getItem("fx_asset")||localStorage.getItem("otc_asset")||"EUR/USD";
$("tf").value=localStorage.getItem("fx_tf")||"60";
$("refresh").value=localStorage.getItem("fx_refresh")||localStorage.getItem("otc_refresh")||"15000";
$("sTf").textContent=tfName();
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
