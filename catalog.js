const categories = [
 {id:'camisetas',name:'Camisetas',image:'camiseta',short:'Camisetas'},
 {id:'bermudas',name:'Bermudas',image:'bermuda',short:'Bermudas'},
 {id:'calcas',name:'Calças',image:'calca',short:'Calças'},
 {id:'blusas',name:'Blusas e moletons',image:'moletom',short:'Blusas'},
 {id:'tenis',name:'Tênis',image:'tenis',short:'Tênis'},
 {id:'acessorios',name:'Acessórios',image:'pulseira',short:'Acessórios'}
];
const products = [
 {id:'camiseta',name:'Camiseta Esportiva Preta',category:'camisetas',colors:['Preto'],description:'Camiseta esportiva preta, com símbolo branco na região do peito e mangas curtas.',tags:['camisa','esporte','preta']},
 {id:'bermuda',name:'Bermuda Jeans Destroyed Cinza',category:'bermudas',colors:['Cinza'],description:'Bermuda jeans de lavagem cinza, com detalhes destroyed e barras desfiadas.',tags:['short','jeans','destroyed']},
 {id:'calca',name:'Calça Jeans Destroyed Cinza',category:'calcas',colors:['Cinza'],description:'Calça jeans com lavagem cinza e detalhes destroyed nas pernas.',tags:['jeans','destroyed']},
 {id:'moletom',name:'Moletom Preto com Capuz',category:'blusas',colors:['Preto'],description:'Moletom preto com capuz, bolso frontal e símbolo branco.',tags:['blusa','hoodie','casaco']},
 {id:'tenis',name:'Tênis Esportivo Preto e Laranja',category:'tenis',colors:['Preto','Laranja'],description:'Tênis esportivo de cabedal preto e laranja, com solado escuro e detalhes visíveis na fotografia.',tags:['sneaker','calçado','esporte']},
 {id:'pulseira',name:'Pulseira Metálica Escura',category:'acessorios',colors:['Grafite'],description:'Pulseira em tonalidade metálica escura, com elementos decorativos e fecho ajustável visível na imagem.',tags:['acessório','pulseira','metal','preto']}
].map(product=>({...product,slug:product.id,images:[`assets/${product.id}.png`],priceCents:null,previousPriceCents:null,brand:null,variants:[],sizes:[],stock:null,availability:'pending',published:true,featured:true,createdAt:null}));

