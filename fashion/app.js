// DROPZONE Fashion Archive — Google Programmable Search embed.
// SETUP: Replace the value below with your Google Programmable Search Engine ID (cx).
// Create a search engine at https://programmablesearchengine.google.com/ and enable
// "Search the entire web". Google requires this ID; it cannot be safely bypassed.
const GOOGLE_CSE_ID = 'PASTE_YOUR_GOOGLE_CSE_ID_HERE';
const $ = id => document.getElementById(id);
const form = $('finder-form');
const fields = ['query','style','category','color','size','min-price','max-price','fit','condition'];
let googleReady = false;
let pendingQuery = '';

function buildQuery(){
 const v=id=>$(id).value.trim();
 const parts=[v('query'),v('style'),v('category'),v('color'),v('size')&&v('size')+' size',v('fit')&&v('fit')+' fit',v('condition')==='Secondhand'?'secondhand vintage':v('condition'), 'clothing'].filter(Boolean);
 const budget=[];
 if(v('min-price'))budget.push('at least $'+v('min-price'));
 if(v('max-price'))budget.push('under $'+v('max-price'));
 if(budget.length)parts.push(budget.join(' '));
 return parts.join(' ');
}
function showSetup(){
 $('setup-note').classList.remove('hidden');
 $('search-status').textContent='Add your Google Search Engine ID in app.js to activate embedded results.';
}
function runSearch(){
 const query=buildQuery();
 if(!query || query==='clothing'){$('search-status').textContent='Enter a piece or choose filters to search.';return;}
 pendingQuery=query;
 $('setup-note').classList.toggle('hidden',googleReady);
 $('result-title').textContent=query;
 $('result-count').textContent='SEARCHING';
 if(!googleReady){showSetup();return;}
 try{
  const element=window.google?.search?.cse?.element?.getElement('dropzoneArchive');
  if(element){element.execute(query);$('search-status').textContent='';}
  else{$('search-status').textContent='Google search is loading. Try again in a moment.';}
 }catch(e){$('search-status').textContent='Could not start embedded search. Check the Search Engine ID.';}
}
function loadGoogle(){
 if(!GOOGLE_CSE_ID || GOOGLE_CSE_ID==='PASTE_YOUR_GOOGLE_CSE_ID_HERE'){showSetup();return;}
 window.__gcse={parsetags:'explicit',callback:()=>{
  try{
   window.google.search.cse.element.render({div:'google-results',tag:'searchresults-only',gname:'dropzoneArchive',attributes:{disableWebSearch:false}});
   googleReady=true;$('setup-note').classList.add('hidden');
   if(pendingQuery)runSearch();
  }catch(e){$('search-status').textContent='Google embed could not load. Verify your Search Engine ID.';}
 }};
 const s=document.createElement('script');s.async=true;s.src='https://cse.google.com/cse.js?cx='+encodeURIComponent(GOOGLE_CSE_ID);document.head.appendChild(s);
}
form.addEventListener('submit',e=>{e.preventDefault();runSearch();$('results').scrollIntoView({behavior:'smooth'});});
form.addEventListener('reset',()=>setTimeout(()=>{$('result-title').innerHTML='Waiting for a search<span>.</span>';$('result-count').textContent='0 RESULTS';$('search-status').textContent='';$('google-results').innerHTML='<div class="gcse-searchresults-only" data-gname="dropzoneArchive"></div>';},0));
for(const id of fields){$(id).addEventListener('change',()=>{if($('query').value.trim())runSearch();});}
loadGoogle();