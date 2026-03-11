// Configura Supabase con le tue credenziali
  const totalVotes = Object.values(votesCount).reduce((a,b)=>a+b,0);
  return PLAYERS.map(p=>({
    name:p,
    votes: votesCount[p] || 0,
    odds: (1 + totalVotes / ((votesCount[p]||0)+1)).toFixed(2)
  }));
}

async function vote(betId, playerName){
  const username = getName();
  if(!username){alert('Inserisci il tuo nome'); return;}
  const { data: existingVote } = await supabase.from('votes').select('*').eq('bet_id', betId).eq('username', username);
  if(existingVote.length>0){alert('Hai già votato'); return;}
  await supabase.from('votes').insert([{bet_id:betId, username:username, option_id:PLAYERS.indexOf(playerName)}]);
  fetchBets();
}

async function setWinner(betId, playerName){
  if(!isAdmin) return;
  await supabase.from('bets').update({winner_id:PLAYERS.indexOf(playerName)}).eq('id',betId);
  fetchBets();
}

async function createBet(){
  if(!isAdmin) return;
  const title = prompt('Titolo scommessa');
  if(!title) return;
  await supabase.from('bets').insert([{title, winner_id:null}]);
  fetchBets();
}

function renderBets(bets){
  const container = document.getElementById('bets');
  container.innerHTML='';
  bets.forEach(bet=>{
    const card = document.createElement('div');
    card.className='card';
    let html=`<h3>${bet.title}</h3>`;
    const votesCount = {}; // da integrare con voti reali
    const odds = calculateOdds(votesCount);
    odds.forEach(opt=>{
      html+=`<div class='option'><span>${opt.name} (${opt.odds}) - voti: ${opt.votes}</span>`;
      html+=`<div>`;
      html+=`<button onclick='vote(${bet.id},"${opt.name}")'>Vota</button>`;
      if(isAdmin) html+=` <button onclick='setWinner(${bet.id},"${opt.name}")'>Vincitore</button>`;
      html+=`</div></div>`;
    });
    if(isAdmin) html+=`<button onclick='createBet()' class='mt-2 bg-green-600 px-3 py-1 rounded'>➕ Nuova scommessa</button>`;
    card.innerHTML=html;
    container.appendChild(card);
  });
}

function renderLeaderboard(votesData){
  const lb = document.getElementById('leaderboard');
  lb.innerHTML='';
  const scores={};
  votesData.forEach(vote=>{
    if(!scores[vote.username]) scores[vote.username]=0;
    if(vote.option_id==vote.winner_id) scores[vote.username]+=1;
  });
  Object.entries(scores).sort((a,b)=>b[1]-a[1]).forEach(([name,score])=>{
    const div=document.createElement('div');
    div.innerHTML=`${name}: ${score}`;
    lb.appendChild(div);
  });
}

fetchBets();