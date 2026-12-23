const $ = (id) => document.getElementById(id);
const fields = ['query','category','style','color','size','min-price','max-price','fit','condition','sort'];
const form = $('finder-form');

function buildSearch() {
  const query = $('query').value.trim();
  const category = $('category').value;
  const style = $('style').value;
  const color = $('color').value;
  const size = $('size').value;
  const min = $('min-price').value.trim();
  const max = $('max-price').value.trim();
  const fit = $('fit').value;
  const condition = $('condition').value;
  const terms = [query, category, style, color && color + ' color', size && size + ' size', fit && fit + ' fit', condition === 'Secondhand / vintage' ? 'secondhand vintage' : condition, 'clothing'].filter(Boolean);
  const phrase = terms.join(' ');
  const shopping = new URL('https://www.google.com/search');
  shopping.searchParams.set('tbm','shop');
  shopping.searchParams.set('q',phrase);
  if (min) shopping.searchParams.set('tbs','mr:1,price:'+min+'-'+(max || ''));
  else if (max) shopping.searchParams.set('tbs','mr:1,price:0-'+max);
  const resale = new URL('https://www.ebay.com/sch/i.html');
  resale.searchParams.set('_nkw',[query,category,style,color,fit,'clothing'].filter(Boolean).join(' '));
  if (max) resale.searchParams.set('_udhi',max);
  if (min) resale.searchParams.set('_udlo',min);
  resale.searchParams.set('LH_ItemCondition',condition === 'New' ? '1000' : condition === 'Secondhand / vintage' ? '3000' : '0');
  return {phrase,shopping:shopping.toString(),resale:resale.toString(),min,max};
}

function renderResults() {
  const data = buildSearch();
  const hasFilters = fields.some(id => $(id).value.trim() !== '');
  if (!hasFilters) return;
  const low = data.min ? '$'+Number(data.min).toLocaleString() : '$0';
  const high = data.max ? '$'+Number(data.max).toLocaleString() : 'no limit';
  $('empty-state').classList.add('hidden');
  $('search-summary').classList.remove('hidden');
  $('result-actions').classList.remove('hidden');
  $('disclaimer').classList.remove('hidden');
  $('search-summary').innerHTML = '<strong>SEARCHING FOR:</strong> ' + escapeHTML(data.phrase) + '<br><strong>BUDGET:</strong> ' + low + ' — ' + high + ' USD';
  $('google-shopping').href = data.shopping;
  $('ebay-shopping').href = data.resale;
  $('result-count').textContent = 'LIVE SHOPPING SEARCH READY';
  const ideas = [
    ['01','START WITH THE EXACT PIECE','Your description is sent into a live shopping search with your selected category, style, color and size.'],
    ['02','KEEP YOUR BUDGET IN CHECK','Your minimum and maximum price are included where the shopping provider supports price filtering.'],
    ['03','COMPARE BEFORE YOU BUY','Open multiple sellers and check shipping, sizing, return policies and the final checkout price.']
  ];
  $('suggestions').innerHTML = ideas.map(([n,title,body]) => '<article class="suggestion"><span class="num">'+n+'</span><h3>'+title+'</h3><p>'+body+'</p></article>').join('');
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

form.addEventListener('submit', event => { event.preventDefault(); renderResults(); $('results').scrollIntoView({behavior:'smooth',block:'start'}); });
$('quick-search').addEventListener('click', () => {
  $('query').value = 'streetwear';
  $('style').value = 'Streetwear';
  $('max-price').value = '100';
  $('sort').value = 'low';
  renderResults();
  $('results').scrollIntoView({behavior:'smooth',block:'start'});
});
form.addEventListener('reset', () => {
  setTimeout(() => {
    $('empty-state').classList.remove('hidden');
    $('search-summary').classList.add('hidden');
    $('result-actions').classList.add('hidden');
    $('disclaimer').classList.add('hidden');
    $('suggestions').innerHTML = '';
    $('result-count').textContent = 'WAITING FOR SEARCH';
    $('results-head').scrollIntoView({behavior:'smooth',block:'start'});
  },0);
});
for (const id of fields) $(id).addEventListener('change', () => {
  if (fields.some(field => $(field).value.trim() !== '')) renderResults();
});
