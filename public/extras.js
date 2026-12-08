/* Wingman extras: openers by her profile theme, dead-chat revivers, first-date ideas, tracker texts. */
const OPEN = [
{id:"travel",n:{pt:"✈️ Viagem",fr:"✈️ Voyage",en:"✈️ Travel"},r:{
 pt:["Essa foto em [lugar] me deixou com inveja. Melhor comida que você comeu lá?","Pergunta séria: praia ou cidade grande? Isso diz muito sobre uma pessoa 😏","Você parece do tipo que já perdeu um voo. Acertei?"],
 fr:["Cette photo à [lieu] me rend jaloux. Le meilleur plat que t'as mangé là-bas ?","Question sérieuse : plage ou grande ville ? Ça en dit long sur quelqu'un 😏","T'as l'air du genre à avoir déjà raté un avion. J'ai bon ?"],
 en:["That photo in [place] made me jealous. Best thing you ate there?","Serious question: beach or big city? Says a lot about a person 😏","You look like someone who's missed a flight before. Am I right?"]}},
{id:"beach",n:{pt:"🌊 Praia / surf",fr:"🌊 Plage / surf",en:"🌊 Beach / surf"},r:{
 pt:["Biarritz ou Anglet? Escolhe bem que isso pode acabar com a gente 😏","Você surfa ou só tira foto bonita na prancha? Sem julgamento… muito","Pôr do sol na praia é seu lugar favorito ou eu chutei errado?"],
 fr:["Biarritz ou Anglet ? Choisis bien, ça peut tout gâcher entre nous 😏","Tu surfes vraiment ou juste pour la photo ? Sans jugement… enfin presque","Coucher de soleil à la plage, c'est ton spot préféré ou j'ai tout faux ?"],
 en:["Biarritz or Anglet? Choose wisely, this could end us 😏","Do you actually surf or just pose with the board? No judgment… mostly","Sunset at the beach your favorite spot, or am I way off?"]}},
{id:"dog",n:{pt:"🐶 Pet",fr:"🐶 Animal",en:"🐶 Pet"},r:{
 pt:["Preciso ser honesto: dei like pelo seu cachorro. Qual o nome dele?","Seu pet aprova novos amigos ou preciso passar numa entrevista?","Quem manda na casa: você ou ele? 😂"],
 fr:["Je dois être honnête : j'ai liké pour ton chien. Il s'appelle comment ?","Ton animal accepte les nouveaux amis ou je dois passer un entretien ?","Qui commande à la maison : toi ou lui ? 😂"],
 en:["Gotta be honest: I swiped for your dog. What's their name?","Does your pet approve new friends or do I need an interview?","Who's the boss at home: you or them? 😂"]}},
{id:"gym",n:{pt:"💪 Academia / esporte",fr:"💪 Sport",en:"💪 Gym / sport"},r:{
 pt:["Você parece aquela pessoa que treina perna sem reclamar. Respeito.","Qual esporte você é boa demais? Quero saber onde não te desafiar 😏","Treino de manhã ou à noite? Isso define compatibilidade."],
 fr:["T'as l'air de celle qui fait les jambes sans râler. Respect.","T'es trop forte dans quel sport ? Que je sache où ne pas te défier 😏","Sport le matin ou le soir ? Ça décide de la compatibilité."],
 en:["You look like someone who never skips leg day. Respect.","Which sport are you too good at? So I know where not to challenge you 😏","Morning or evening workouts? This decides compatibility."]}},
{id:"food",n:{pt:"🍕 Comida",fr:"🍕 Bouffe",en:"🍕 Food"},r:{
 pt:["Debate rápido: melhor comida da sua vida. Vai.","Você cozinha ou é especialista em delivery? As duas respostas são válidas 😂","Se eu te levar pra comer, você escolhe ou deixa comigo?"],
 fr:["Débat express : le meilleur plat de ta vie. Vas-y.","Tu cuisines ou t'es experte en livraison ? Les deux sont valables 😂","Si je t'emmène manger, tu choisis ou tu me fais confiance ?"],
 en:["Quick debate: best meal of your life. Go.","Do you cook or are you a delivery expert? Both answers are valid 😂","If I take you to eat, do you pick or trust me?"]}},
{id:"music",n:{pt:"🎵 Música / festa",fr:"🎵 Musique / soirée",en:"🎵 Music / party"},r:{
 pt:["Última música que você ouviu no repeat? Sem vergonha.","Você é da pista ou do bar conversando?","Show que você nunca vai esquecer?"],
 fr:["Dernière chanson que t'as écoutée en boucle ? Sans honte.","T'es plutôt piste de danse ou bar à discuter ?","Le concert que t'oublieras jamais ?"],
 en:["Last song you had on repeat? No shame.","Are you a dance floor person or a chat-at-the-bar person?","A concert you'll never forget?"]}},
{id:"smile",n:{pt:"😊 Só fotos / sorriso",fr:"😊 Juste des photos",en:"😊 Just photos"},r:{
 pt:["Seu sorriso na 2ª foto merece um prêmio. Me conta algo que te faz rir assim.","Perfil misterioso, gostei. Me dá uma pista: o que você faz num domingo perfeito?","Três palavras pra te descrever. Eu chuto as minhas depois 😏"],
 fr:["Ton sourire sur la 2e photo mérite un prix. Dis-moi ce qui te fait rire comme ça.","Profil mystérieux, j'aime bien. Un indice : ton dimanche parfait ?","Trois mots pour te décrire. Je devine les miens après 😏"],
 en:["Your smile in photo 2 deserves an award. What makes you laugh like that?","Mysterious profile, I like it. Give me a clue: your perfect Sunday?","Three words to describe you. I'll guess mine after 😏"]}},
{id:"bio",n:{pt:"📝 Bio engraçada",fr:"📝 Bio drôle",en:"📝 Funny bio"},r:{
 pt:["Sua bio me fez rir. Agora a pressão tá toda em mim 😅","Li sua bio e tenho uma objeção formal: [ponto da bio]. Defenda-se.","Ok, sua bio passou no teste. Agora é minha vez de passar no seu?"],
 fr:["Ta bio m'a fait rire. Maintenant toute la pression est sur moi 😅","J'ai lu ta bio et j'ai une objection : [point de la bio]. Défends-toi.","Ok, ta bio a passé le test. À moi de passer le tien ?"],
 en:["Your bio made me laugh. Now all the pressure's on me 😅","Read your bio and I have a formal objection: [bio point]. Defend yourself.","Okay, your bio passed my test. Do I get to take yours?"]}}
];

const REVIVE = {id:"revive",k:[],
 n:{pt:"Ressuscitar conversa",fr:"Relancer une conversation",en:"Revive a chat"},
 r:{pt:["Ok, vou ser direto: eu ainda te devo aquele café ☕ Essa semana?","Acabei de ver [algo] e lembrei de você. Ainda tá viva? 😂","Nova regra: quem sumiu paga o primeiro drink. Eu pago, vai 😏"],
    fr:["Bon, je vais être direct : je te dois toujours ce café ☕ Cette semaine ?","Je viens de voir [un truc] et j'ai pensé à toi. Toujours en vie ? 😂","Nouvelle règle : celui qui disparaît paie le premier verre. Allez, c'est pour moi 😏"],
    en:["Okay, I'll be direct: I still owe you that coffee ☕ This week?","Just saw [something] and thought of you. Still alive? 😂","New rule: whoever disappears buys the first drink. Fine, I'll pay 😏"]},
 note:{pt:"Mande só uma. Sem cobrança, sem “por que sumiu?”. Se ela não responder, deixe ir.",fr:"Un seul message. Pas de reproche, pas de « pourquoi t'as disparu ? ». Si elle répond pas, laisse filer.",en:"Send just one. No guilt-tripping, no “why'd you vanish?”. If she doesn't reply, let it go."}};

/* First-date ideas around Bayonne */
const IDEAS = [
 {cost:"€",min:60,n:{pt:"Café + volta nos cais da Nive",fr:"Café + balade sur les quais de la Nive",en:"Coffee + walk on the Nive quays"},d:{pt:"Leve e fácil de esticar se tiver clima. Ótimo pra primeiro encontro.",fr:"Léger et facile à prolonger si ça accroche. Idéal pour un premier rendez-vous.",en:"Light and easy to extend if it clicks. Ideal first date."}},
 {cost:"€€",min:90,n:{pt:"Drink no Petit Bayonne",fr:"Un verre au Petit Bayonne",en:"Drinks in Petit Bayonne"},d:{pt:"Bares lado a lado: se um tá cheio, troca. Clima animado.",fr:"Bars côte à côte : si l'un est plein, on change. Ambiance animée.",en:"Bars side by side: if one's full, switch. Lively vibe."}},
 {cost:"€",min:90,n:{pt:"Pôr do sol na Grande Plage, Biarritz",fr:"Coucher de soleil à la Grande Plage, Biarritz",en:"Sunset at Grande Plage, Biarritz"},d:{pt:"Romântico sem esforço. Leve algo pra beber e depois caminhe até o Rocher de la Vierge.",fr:"Romantique sans effort. Prends à boire puis marche jusqu'au Rocher de la Vierge.",en:"Romantic without trying. Bring drinks, then walk to the Rocher de la Vierge."}},
 {cost:"€",min:60,n:{pt:"Chocolate quente numa chocolateria",fr:"Chocolat chaud dans une chocolaterie",en:"Hot chocolate at a chocolatier"},d:{pt:"Bayonne é a capital do chocolate na França. Bom tema de conversa e ótimo no inverno.",fr:"Bayonne, capitale du chocolat en France. Bon sujet de conversation, parfait en hiver.",en:"Bayonne is France's chocolate capital. Good talking point, perfect in winter."}},
 {cost:"€€",min:90,n:{pt:"Tapas nas Halles de Bayonne",fr:"Tapas aux Halles de Bayonne",en:"Tapas at Les Halles de Bayonne"},d:{pt:"Dividir pratos aproxima. Melhor no fim de semana de manhã/meio-dia.",fr:"Partager des plats, ça rapproche. Top le week-end en fin de matinée.",en:"Sharing plates brings you closer. Best on weekend late mornings."}},
 {cost:"€",min:120,n:{pt:"Caminhada na praia de Anglet",fr:"Balade sur les plages d'Anglet",en:"Walk along Anglet beaches"},d:{pt:"Ativo e descontraído. Termina num café na praia.",fr:"Actif et détendu. Finissez dans un café en bord de mer.",en:"Active and relaxed. End at a beach café."}},
 {cost:"€€",min:120,n:{pt:"Atividade: escalada, boliche ou minigolfe",fr:"Activité : escalade, bowling ou minigolf",en:"Activity: climbing, bowling or mini golf"},d:{pt:"Um pouco de competição tira a tensão e dá risada.",fr:"Un peu de compétition casse la glace et fait rire.",en:"A little competition breaks the ice and gets you laughing."}},
 {cost:"€€€",min:150,n:{pt:"Jantar (2º ou 3º encontro)",fr:"Dîner (2e ou 3e rendez-vous)",en:"Dinner (2nd or 3rd date)"},d:{pt:"Deixe o jantar pra depois: no primeiro, prefira algo curto e leve.",fr:"Garde le dîner pour plus tard : au premier, mieux vaut court et léger.",en:"Save dinner for later: first dates work best short and light."}}
];
const IDEAS_T = {pt:"Ideias de encontro em Bayonne e região",fr:"Idées de rendez-vous à Bayonne et autour",en:"Date ideas around Bayonne"};

/* Match tracker texts */
const MT = {
pt:{tab:"Conversas",title:"Minhas conversas",add:"Adicionar",name:"Nome dela",app:"App",note:"Nota (ex.: gosta de surf, tem um gato)",save:"Salvar",cancel:"Cancelar",empty:"Nenhuma conversa ainda. Adicione cada match pra não perder ninguém.",
 stages:["Match","Conversando","Pegou o número","Encontro marcado","Saímos"],days:d=>d===0?"hoje":d===1?"há 1 dia":`há ${d} dias`,stale:"Parada",revive:"Ressuscitar",del:"Apagar",next:"Avançar etapa",
 sum:(a,b,c)=>`${a} conversas · ${b} números · ${c} encontros`,tipStale:"Conversas paradas há 3+ dias: mande uma mensagem de retomada ou deixe ir."},
fr:{tab:"Conversations",title:"Mes conversations",add:"Ajouter",name:"Son prénom",app:"Appli",note:"Note (ex. : aime le surf, a un chat)",save:"Enregistrer",cancel:"Annuler",empty:"Aucune conversation. Ajoute chaque match pour n'en perdre aucun.",
 stages:["Match","On discute","Numéro obtenu","Rendez-vous calé","On est sortis"],days:d=>d===0?"aujourd'hui":d===1?"il y a 1 jour":`il y a ${d} jours`,stale:"En pause",revive:"Relancer",del:"Supprimer",next:"Étape suivante",
 sum:(a,b,c)=>`${a} conversations · ${b} numéros · ${c} rendez-vous`,tipStale:"Conversations en pause depuis 3+ jours : relance une fois ou laisse filer."},
en:{tab:"Chats",title:"My chats",add:"Add",name:"Her name",app:"App",note:"Note (e.g. likes surfing, has a cat)",save:"Save",cancel:"Cancel",empty:"No chats yet. Add every match so none slip away.",
 stages:["Match","Talking","Got her number","Date set","We went out"],days:d=>d===0?"today":d===1?"1 day ago":`${d} days ago`,stale:"Stalled",revive:"Revive",del:"Delete",next:"Next stage",
 sum:(a,b,c)=>`${a} chats · ${b} numbers · ${c} dates`,tipStale:"Chats stalled 3+ days: send one revive message or let it go."}
};
const OPEN_T = {pt:"Primeira mensagem: o perfil dela tem…",fr:"Premier message : son profil parle de…",en:"First message: her profile shows…"};
