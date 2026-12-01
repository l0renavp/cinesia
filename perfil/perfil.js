// 1. GERENCIADOR DE ESTADO DO USUÁRIO 
const UserStore = {
getKey: () => 'cinesia_user_data',

// Obtém dados do usuário 
getUser: function() {
const stored = localStorage.getItem(this.getKey());
if (stored) return JSON.parse(stored);
return {
nome: "Lorena",
email: "lorena@email.com",
cpf: "123.456.789-00",
telefones: ["(11) 98765-4321"]
};
},

// Salva ou atualiza os dados
setUser: function(data) {
const current = this.getUser();
const updated = { ...current, ...data };
localStorage.setItem(this.getKey(), JSON.stringify(updated));
return updated;
},

// Limpa a sessão (Logout)
logout: function() {
localStorage.removeItem(this.getKey());
}
};

// 2. SISTEMA DE ROTAS / NAVEGAÇÃO ENTRE PÁGINAS
const Router = {
routes: {
'cart': 'carrinho.html',
'search': 'busca.html',
'seguranca': 'seguranca.html',
'pedidos': 'pedidos.html',
'enderecos': 'enderecos.html',
'pagamentos': 'pagamentos.html',
'atendimento': 'contato.html',
'login': 'login.html'
},
navigate: function(routeKey, queryParams = '') {
const targetPage = this.routes[routeKey];
if (targetPage) {
const finalUrl = queryParams ? `${targetPage}?${queryParams}` : targetPage;
console.log(`[Router] Navegando para: ${finalUrl}`);

// REDIRECIONAMENTO REAL (Descomente quando criar as outras páginas):
// window.location.href = finalUrl;
alert(`Navegando para a página: ${targetPage}${queryParams ? ' (' + queryParams + ')' : ''}`);
} else {
console.warn(`[Router] Rota não encontrada: ${routeKey}`);
}
}
};

// 3. GERENCIADOR DO CARRINHO DE COMPRAS
const CartManager = {
getCartCount: function() {
const cart = JSON.parse(localStorage.getItem('cinesia_cart') || '[]');
return cart.reduce((total, item) => total + (item.qtd || 1), 0);
},
openCart: function() {
const totalItems = this.getCartCount();
console.log(`[Carrinho] Abrindo carrinho com ${totalItems} itens.`);
Router.navigate('cart');
}
};

// 4. INICIALIZAÇÃO DA PÁGINA E EVENTOS DOM
document.addEventListener('DOMContentLoaded', () => {
const currentUser = UserStore.getUser();
const userNameElement = document.getElementById('user-name-text') || document.querySelector('.user-name');
if (userNameElement) {
userNameElement.innerText = currentUser.nome;
}

// Editar Perfil
const btnEdit = document.getElementById('btn-edit-profile') || document.querySelector('.btn-edit');
if (btnEdit && userNameElement) {
btnEdit.addEventListener('click', () => {
const novoNome = prompt("Editar nome de exibição:", userNameElement.innerText);
if (novoNome && novoNome.trim() !== "") {
const updated = UserStore.setUser({ nome: novoNome.trim() });
userNameElement.innerText = updated.nome;
alert("Nome atualizado com sucesso!");
}
});
}

// Cabeçalho (Busca, Carrinho e Usuário)
const btnSearch = document.getElementById('btn-search');
if (btnSearch) {
btnSearch.addEventListener('click', () => {
const termo = prompt("O que você está procurando?");
if (termo && termo.trim() !== "") {
Router.navigate('search', `q=${encodeURIComponent(termo.trim())}`);
}
});
}

const btnCart = document.getElementById('btn-cart');
if (btnCart) {
btnCart.addEventListener('click', () => {
CartManager.openCart();
});
}

const btnUser = document.getElementById('btn-user');
if (btnUser) {
btnUser.addEventListener('click', () => {
alert("Você já está na sua página de perfil.");
});
}
});

// 5. FUNÇÃO GLOBAL DE ROTEAMENTO
function abrirPagina(chaveRota) {
Router.navigate(chaveRota);
}