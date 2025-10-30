$(document).ready(function() {
    let currentUserId = null;

    function initializeAndGetUserId() {
        const userString = localStorage.getItem('user');
        if (!userString) {
            window.location.href = '/auth/login.html';
            return null;
        }
        const user = JSON.parse(userString);
        currentUserId = user.id;
        return user.id;
    }

    if (!initializeAndGetUserId()) {
        return; 
    }

    $('.fab-main').on('click', function() {
        $(this).closest('.fab-container').toggleClass('active');
    });

    function closeFabMenu() {
        $('.fab-container').removeClass('active');
    }

    function setTodayDate() {
        const today = new Date().toISOString().split('T')[0];
        $('#expense-data, #income-data').val(today);
    }

    function formatCurrency(input) {
        let value = input.value.replace(/\D/g, '');

        if (value === "") {
            input.value = "";
            return;
        }

        let numberValue = parseFloat(value) / 100;

        let formattedValue = numberValue.toLocaleString('pt-BR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2 
        });

        input.value = formattedValue;
    }

    $('.money-mask').on('input', function() {
        formatCurrency(this);
    });

    $('#btn-add-expense').on('click', function() {
        setTodayDate();
        $('#modal-expense').addClass('active');
        closeFabMenu();
    });

    $('#btn-add-income').on('click', function() {
        setTodayDate();
        $('#modal-income').addClass('active');
        closeFabMenu();
    });

    function closeModalAndReset(modalElement) {
        $(modalElement).removeClass('active');

        $(modalElement).find('form')[0].reset();
        $('.money-mask').val('');
        
        if (expenseSelect) expenseSelect.setChoiceByValue('');
        if (incomeSelect) incomeSelect.setChoiceByValue('');

        setTodayDate();
    }

    $('.modal-close').on('click', function() {
        const modalToClose = $(this).closest('.modal');
        closeModalAndReset(modalToClose);
    });

    $('.modal').on('click', function(e) {
        if (e.target === this) {
            closeModalAndReset(this);
        }
    });

    function getUserId() {
        const userString = localStorage.getItem('user');
        if (!userString) {
            Swal.fire('Erro!', 'Usuário não logado. Faça login novamente.', 'error')
                .then(() => window.location.href = '/auth/login.html');
            return null;
        }
        const user = JSON.parse(userString);
        return user.id;
    }


    function renderTransactions(transactions) {
        const list = $('.transaction-list');
        const emptyState = $('.transaction-list-empty');

        list.empty();

        if (transactions.length === 0) {
            emptyState.css('display', 'flex'); 
            list.hide();

        } else {
            emptyState.hide(); 
            list.show(); 

            transactions.forEach(item => {
                const tipo = item.HIS_TYPE;
                const valor = parseFloat(item.HIS_VALUE);

                const classType = tipo === 'ganho' ? 'income' : 'expense';
                const icon = tipo === 'ganho' ? 'fa-dollar-sign' : 'fa-shopping-cart';

                // Formata o valor para R$
                const valorFormatado = valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
                const sign = tipo === 'ganho' ? '+' : '-';

                const itemHtml = `
                    <li class="transaction-item">
                        <div class="header-info-tl">
                            <div class="icon ${classType}">
                                <i class="fa-solid ${icon}"></i>
                            </div>
                            <div class="transaction-details">
                                <span class="title">${item.HIS_DESCRIPTION}</span>
                                <span class="subtitle">${item.HIS_TAG}</span>
                            </div>
                        </div>
                        <span class="transaction-amount ${classType}">${sign}${valorFormatado}</span>
                    </li>
                `;
                
                list.append(itemHtml);
            });
        }
    }

    async function loadRecentTransactions() {
        const userId = getUserId();
        if (!userId) {
            renderTransactions([]); 
            return;
        }

        try {
            const response = await $.ajax({
                type: 'GET',
                url: `/api/transactions?userId=${userId}`
            });
            
            renderTransactions(response.transactions);

        } catch (error) {
            console.error("Erro ao carregar transações:", error);
            Swal.fire('Erro!', 'Não foi possível carregar seu histórico.', 'error');
        }
    }


    //envio para api
    async function handleTransactionSubmit(tipo, formId, modalId) {
        const userId = getUserId();
        if (!userId) return;

        const valorFormatado = $(`#${formId}-valor`).val();
        const valor = parseFloat(valorFormatado.replace(/\./g, '').replace(',', '.'));
        const descricao = $(`#${formId}-descricao`).val();
        const categoria = $(`#${formId}-categoria`).val();
        const data = $(`#${formId}-data`).val();

        if (!valor || !descricao || !categoria || !data) {
            Swal.fire('Atenção!', 'Preencha todos os campos.', 'warning');
            return;
        }
        
        const dataToSend = {
            valor,
            descricao,
            categoria,
            data,
            userId,
            tipo
        };

        try {
            const response = await $.ajax({
                type: 'POST',
                url: '/api/transactions',
                contentType: 'application/json',
                data: JSON.stringify(dataToSend),
            });

            Swal.fire('Sucesso!', response.message, 'success');
            closeModalAndReset($(modalId));

            loadRecentTransactions();
        
        } catch (error) {
            const errorMessage = error.responseJSON ? error.responseJSON.message : 'Erro ao conectar-se ao servidor.';
            Swal.fire('Erro!', errorMessage, 'error');
        }
    }

    $('#expense-form').on('submit', function(e) {
        e.preventDefault();
        handleTransactionSubmit('gasto', 'expense', '#modal-expense');
    });

    $('#income-form').on('submit', function(e) {
        e.preventDefault();
        handleTransactionSubmit('ganho', 'income', '#modal-income');
    });


    const choicesConfig = {
        searchEnabled: false,
        itemSelectText: 'Selecionar',
        shouldSort: false, 
        allowHTML: false,
    };

    const expenseSelect = new Choices('#expense-categoria', choicesConfig);
    const incomeSelect = new Choices('#income-categoria', choicesConfig);

    $('#btn-logout').on('click', function(e) {
        e.preventDefault();
        localStorage.removeItem('user');
        window.location.href = '/auth/login.html';
    });

    setTodayDate();
    loadRecentTransactions();
});