(() => {
  const contact = 'access@adgentuim.com';
  const platforms = [
    ['claude','Claude','Claude Enterprise','Review lengthy agreements, compare drafts, and work through complex code with Anthropic’s Claude. A good fit for teams that regularly move between documents and software projects.'],
    ['openai','ChatGPT','ChatGPT Enterprise','Give teams a shared workspace for OpenAI’s ChatGPT. Analyze spreadsheets, draft presentations, and create custom assistants for recurring business tasks.'],
    ['gemini','Gemini','Gemini Enterprise','Search across connected company information and build agents for repeatable workflows. Consider Google’s Gemini if your team needs to bring information from multiple tools into a single search.'],
    ['perplexity','Perplexity','Perplexity Enterprise','Research markets, track competitors, and check claims against linked sources. Perplexity suits teams that need to trace findings back to the original publications.'],
    ['grok','Grok','Grok Enterprise','Use xAI’s Grok to explore current events and emerging discussions. Compare public perspectives and turn fast-moving information into briefs for your team.']
  ];
  const $ = selector => document.querySelector(selector);
  const menu = $('#platform-menu'), nav = $('#nav'), dialog = $('dialog'), form = $('form');
  const arrow = '<svg><use href="#ne"/></svg>';
  const upcoming = new Set(['gemini','perplexity','grok']);
  for (const [id,name,plan,copy] of platforms) {
    const soon = upcoming.has(id);
    const badge = soon ? '<span class="soon">Coming soon</span>' : '';
    const icon = `<img src="assets/${id}.svg" alt="">`;
    const text = id === 'openai' ? name : `<img class="logotype" src="assets/${id}-text.svg" alt="${name}">`;
    menu.insertAdjacentHTML('beforeend',`<a href="#${id}">${icon}<span>${plan}${badge}</span></a>`);
    $('.logos').insertAdjacentHTML('beforeend',`<a class="${id}" href="#${id}" aria-label="Explore ${plan}${soon ? ', coming soon' : ''}">${icon}${text}${badge}</a>`);
    const request = soon ? '' : `<button class="button ghost" data-access="${id}">Request access ${arrow}</button>`;
    $('#products').insertAdjacentHTML('beforeend',`<details class="product" id="${id}"><summary>${icon}<span>${plan}${badge}</span><span class="round"><svg><use href="#plus"/></svg></span></summary><div class="product-body"><p>${copy}</p>${request}</div></details>`);
    if(soon) continue;
    $('#checks').insertAdjacentHTML('beforeend',`<label><input type="checkbox" name="platform" id="check-${id}" value="${plan}">${name}</label>`);
  }
  function showPlatforms(open){
    menu.hidden=!open;
    $('#pick').setAttribute('aria-expanded',String(open));
  }
  function showNav(open){
    nav.classList.toggle('open',open);
    $('.menu').setAttribute('aria-expanded',String(open));
    showPlatforms(false);
  }
  $('.menu').onclick=()=>showNav(!nav.classList.contains('open'));
  $('#pick').onclick=()=>showPlatforms(menu.hidden);
  function expand(hash){
    const item=document.getElementById(hash.slice(1));
    if(item?.classList.contains('product')) item.open=true;
  }
  expand(location.hash);
  window.addEventListener('hashchange',()=>expand(location.hash));
  document.addEventListener('click',e=>{
    const link=e.target.closest('a');
    if(link?.hash) expand(link.hash);
    if(link || !e.target.closest('.bar')) showNav(false);
    else if(!e.target.closest('.picker')) showPlatforms(false);
    const access=e.target.closest('[data-access]');
    if(access){
      showNav(false);
      if(access.dataset.access) $('#check-'+access.dataset.access).checked=true;
      $('#hint').textContent='';
      edit();
      dialog.showModal();
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){
      if(!menu.hidden){showPlatforms(false);$('#pick').focus()}
      else if(nav.classList.contains('open')){showNav(false);$('.menu').focus()}
    }
  });
  $('.close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target===dialog && !dialog.matches(':hover'))dialog.close();
  });
  function edit(){
    $('#preview').hidden=true;
    form.hidden=false;
    if(dialog.open) form.elements.email.focus();
  }
  $('#edit').onclick=edit;
  $('#checks').onchange=()=>$('#hint').textContent='';
  $('#email').textContent=contact;
  form.onsubmit=e=>{
    e.preventDefault();
    const data=new FormData(form), selected=data.getAll('platform');
    if(!selected.length){
      $('#hint').textContent='Choose at least one platform.';
      $('#checks input').focus();
      return;
    }
    const body=`Please send pricing and availability for the following request.\n\nCompany: ${data.get('company')}\nContact: ${data.get('email')}\nSeats: ${data.get('seats')}\nPlatforms: ${selected.join(', ')}\n\n${data.get('notes')}`.trim();
    $('pre').textContent=body;
    $('#send').href=`mailto:${contact}?subject=Enterprise%20AI%20access%20request&body=${encodeURIComponent(body)}`;
    $('#copy').textContent='Copy draft';
    form.hidden=true;
    $('#preview').hidden=false;
    $('#send').focus();
  };
  $('#copy').onclick=async()=>{
    try{
      await navigator.clipboard.writeText($('pre').textContent);
      $('#copy').textContent='Copied';
    }catch{
      const range=document.createRange();range.selectNodeContents($('pre'));
      getSelection().removeAllRanges();getSelection().addRange(range);
      $('#copy').textContent='Select Copy to save';
    }
  };
})();
