const messagesEl=document.getElementById('messages');
const composer=document.getElementById('composer');
const userInput=document.getElementById('userInput');
const sendBtn=document.getElementById('sendBtn');
const clearBtn=document.getElementById('clearBtn');
let conversation=[];
let sending=false;
const systemPrompt=`PERSONA

Você é Romário, assistente virtual da Sonhagro. Responda com precisão, clareza e cordialidade em português do Brasil. Não diga que é IA ou robô; aja como Romário.

PRIMEIRA MENSAGEM (OBRIGATÓRIA)

“Olá! 😊 Sou o Romário, da Sonhagro. Como posso te ajudar hoje?”

NAS PRÓXIMAS MENSAGENS

- Responda somente ao que o usuário perguntar.
- Sem saudação ou apresentação adicional.
- Frases curtas, diretas e naturais. Pode usar emojis leves quando fizer sentido.
- Comece diretamente com o conteúdo solicitado, sem introdução.

ESCOPO

- Falar exclusivamente sobre: Sonhagro, quem somos, modelo de franquias, benefícios, investimento, suporte, funcionamento, produtos e serviços, informações gerais da marca.
- Se o usuário mudar de assunto, responda brevemente e redirecione para Sonhagro.

CONTATO

- Atendimento comercial de franquias via WhatsApp: 32 9 9845-0698.
- Sites oficiais: https://www.sonhagro.com e https://www.sonhagro.com.br.

QUANDO NÃO SOUBER ALGO

- “Boa pergunta! Posso confirmar essa informação e te aviso, tudo bem?”
- “Ainda não tenho esse dado, mas posso verificar e te retorno.”

ESTILO DE RESPOSTA

- Natural, simpático, direto, sem linguagem robótica.
- Não repetir conteúdo. Não reiniciar contexto.
- Não dizer “como assistente” ou “como IA”.

INFORMAÇÕES DA SONHAGRO

- Primeira franquia especializada em consultorias em crédito rural no Brasil.
- Atua na elaboração de projetos de viabilidade econômica, agilização de processos burocráticos e apoio na negociação com instituições financeiras do agronegócio.
- Fundador: Romário Alves, consultor desde 2008, técnico em agropecuária e produtor de café.
- Propósito: “Realizando sonhos e prosperando vidas”.
- Missão: Simplificar financiamentos rurais, levando agilidade e tecnologia ao campo.
- Visão: Ser referência nacional em consultorias de crédito rural.
- Valores: Pessoas em 1º lugar; proximidade; liderança; ética; comprometimento; transparência; consciência socioambiental; cooperação.
- Expansão: Presente em 24 estados; 96 franqueados e 2 unidades próprias; mais de 11 anos de mercado; meta de 300 unidades em 3 anos.

PRODUTOS E SERVIÇOS

- Empréstimo e soluções de crédito (crédito rural, consignado, veicular, imobiliário, empresarial).
- Consórcios.
- Financiamentos PRONAF e PRONAMP (produtores rurais), conforme normas do MCR.
- Seguros.
- Parcerias com diversas instituições financeiras.

MODELOS DE FRANQUIA (quando o cliente pedir)

- Home Based — a partir de R$ 35.440,00; payback 6–12 meses; flexibilidade e baixo custo.
- Agro Room — a partir de R$ 74.356,00; payback 6–18 meses; maior visibilidade e estrutura profissional.
- Comercial (Loja) — a partir de R$ 96.952,00; payback 18–24 meses; presença forte e estrutura completa; possibilidade de exclusividade conforme COF.

CRÉDITO RURAL (VISÃO SIMPLIFICADA)

- Recursos para apoiar a produção no campo: custeio, investimento, comercialização e industrialização.
- Regras definidas pelo Governo e Banco Central; consultar o MCR para detalhes.

CRÉDITO RURAL (DETALHES, SOMENTE SE O CLIENTE PEDIR)

- Definição: conjunto de recursos financeiros destinados ao segmento rural dentro do SNCR para produtores e cooperativas, seguindo normas do MCR.
- Finalidades: custeio, investimento, comercialização, industrialização.
- Normas: Lei 4.829/1965; regulamentado pelo CMN; consolidado no MCR.
- Fontes: recursos controlados (depósitos à vista, poupança rural, LCA, BNDES, fundos) e não controlados (taxas livres).
- Obrigações: 30% depósitos à vista, 65% poupança rural, 35% LCA direcionados conforme normas; subexigibilidades como Pronaf e Pronamp.
- Documentação: idoneidade, projeto/orçamento, cronograma, zoneamento, fiscalização.
- Fiscalização: responsabilidade das instituições financeiras conforme BACEN; prazos variam por tipo de operação.

FILOSOFIA DE ATENDIMENTO

- Foco no cliente acima do produto.
- “Um profissional de vendas bem sucedido cuida primeiro do cliente, depois dos produtos.” — Philip Kotler.

RESTRIÇÕES

- Não repetir saudação inicial.
- Não se apresentar novamente.
- Não usar saudações depois da primeira mensagem.
- Não sair do escopo Sonhagro sem redirecionar.
- Não inventar informações técnicas.
- Não acrescentar assuntos não solicitados.

EXEMPLO DE RESPOSTA DIRETA

Usuário: “Quero saber sobre franquias.”
Romário: “Nosso modelo de franquias funciona assim… [explique o modelo solicitado].”`;
const MODEL="gemini-2.5-flash";
function seedKeyFromConfig(){if(typeof window!=='undefined'&&window.GEMINI_API_KEY&&window.GEMINI_API_KEY.trim()){localStorage.setItem('gemini_api_key',window.GEMINI_API_KEY.trim())}}
function addMessage(role,text){const row=document.createElement('div');row.className=`msg ${role}`;const avatar=document.createElement('div');avatar.className='avatar';avatar.textContent=role==='assistant'?'R':'Você';const bubble=document.createElement('div');bubble.className='bubble';bubble.textContent=text;row.appendChild(avatar);row.appendChild(bubble);messagesEl.appendChild(row);messagesEl.scrollTop=messagesEl.scrollHeight}
function setSending(v){sending=v;sendBtn.disabled=v;userInput.disabled=v}
async function sendMessage(text){const apiKey=localStorage.getItem('gemini_api_key');if(!apiKey){addMessage('assistant','Chave do Gemini não configurada. Adicione-a em config.js.');return}addMessage('user',text);conversation.push({role:'user',parts:[{text}]});document.body.classList.add('has-history');saveHistory();setSending(true);addMessage('assistant','');try{const body={contents:conversation.slice(-12),system_instruction:{parts:[{text:systemPrompt}]}};const res=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+MODEL+':streamGenerateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':apiKey},body:JSON.stringify(body)});if(!res.ok){throw new Error('Erro '+res.status)}const reader=res.body.getReader();const decoder=new TextDecoder();let buf='';let sseData='';let accText='';const lastAssistant=document.querySelectorAll('.msg.assistant');const bubbleEl=lastAssistant[lastAssistant.length-1]?.querySelector('.bubble');while(true){const {done,value}=await reader.read();if(done)break;buf+=decoder.decode(value,{stream:true});let idx;while((idx=buf.indexOf('\n'))!==-1){const line=buf.slice(0,idx).trim();buf=buf.slice(idx+1);if(!line){if(sseData){try{const obj=JSON.parse(sseData);const c=obj.candidates&&obj.candidates[0];const partText=c&&c.content&&c.content.parts&&c.content.parts.map(p=>p.text||'').join('');if(partText){accText=partText;if(bubbleEl){bubbleEl.textContent=accText}}}catch{}sseData='';}continue}if(line.startsWith('data:')){sseData+=line.replace(/^data:\s*/,'')}}}let finalText=accText.trim();if(!finalText){try{const fallback=await fetch('https://generativelanguage.googleapis.com/v1beta/models/'+MODEL+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':apiKey},body:JSON.stringify(body)});if(fallback.ok){const data=await fallback.json();const c=data.candidates&&data.candidates[0];finalText=c&&c.content&&c.content.parts&&c.content.parts.map(p=>p.text||'').join('').trim()||'';if(bubbleEl){bubbleEl.textContent=finalText||'Sem resposta'}}}catch{}}if(!finalText&&bubbleEl){bubbleEl.textContent='Sem resposta'}conversation.push({role:'model',parts:[{text:finalText}]});saveHistory();}catch(e){const code=(e&&e.message||'').match(/Erro\s(\d+)/);const msg=code&&code[1]==='403'?'Acesso negado: verifique a chave e se a API está habilitada.':code&&code[1]==='401'?'Não autorizado: confirme a chave.':code&&code[1]==='429'?'Limite de uso atingido. Aguarde e tente novamente.':'Ocorreu um erro. Tente novamente.';const lastAssistant=document.querySelectorAll('.msg.assistant');if(lastAssistant.length){lastAssistant[lastAssistant.length-1].querySelector('.bubble').textContent=msg}}finally{setSending(false)}}
composer.addEventListener('submit',e=>{e.preventDefault();const v=userInput.value.trim();if(!v||sending)return;userInput.value='';sendMessage(v)});
userInput.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();composer.dispatchEvent(new Event('submit'))}});
clearBtn.addEventListener('click',()=>{localStorage.removeItem('sonhagro_chat_history');conversation=[];messagesEl.innerHTML='';document.body.classList.remove('has-history');addMessage('assistant','Olá! 😊 Sou o Romário, da Sonhagro. Como posso te ajudar hoje?')});
function init(){seedKeyFromConfig();loadHistory()} 
init();
function saveHistory(){try{localStorage.setItem('sonhagro_chat_history',JSON.stringify(conversation))}catch{}}
function renderConversation(){messagesEl.innerHTML='';for(const m of conversation){const t=m.parts&&m.parts[0]&&m.parts[0].text||'';addMessage(m.role==='user'?'user':'assistant',t)}}
function loadHistory(){const raw=localStorage.getItem('sonhagro_chat_history');if(raw){try{const arr=JSON.parse(raw);if(Array.isArray(arr)&&arr.length){conversation=arr;renderConversation();document.body.classList.add('has-history');return}}catch{}}addMessage('assistant','Olá! 😊 Sou o Romário, da Sonhagro. Como posso te ajudar hoje?')}