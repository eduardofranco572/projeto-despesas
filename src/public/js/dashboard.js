$(document).ready(function() {
    let extractCurrentPage = 0;
    const extractLimit = 10;
    let extractIsLoading = false;
    let extractUserId = null;
    

    const $extractList = $('.card-extract .extract-list');
    const $extractEmptyState = $('.card-extract .transaction-list-empty');
    const $loadMoreButton = $('#btn-load-more-extract');
    const $loadMoreContainer = $('#load-more-container');


    function initializeUser() {
        const userString = localStorage.getItem('user');

        if (!userString) {
            window.location.href = '/auth/login.html';
            return false;
        }

        const user = JSON.parse(userString);
        extractUserId = user.id; 
        return true;
    }

    // Formata um número para a moeda BRL (R$).
    function formatCurrencyBRL(value) {
        const numberValue = parseFloat(value) || 0;
        return numberValue.toLocaleString('pt-BR', { 
            style: 'currency', 
            currency: 'BRL' 
        });
    }

    // Carrega as estatísticas (gastos, ganhos, saldo) da API
    async function loadStats() {
        if (!extractUserId) return;

        try {
            const stats = await $.ajax({
                type: 'GET',
                url: `/api/stats?userId=${extractUserId}`
            });

            const $gastosEl = $('.stats-row .stat-card:nth-child(1) p');
            const $ganhosEl = $('.stats-row .stat-card:nth-child(2) p');
            const $saldoEl = $('.stats-row .stat-card:nth-child(3) p');

            $gastosEl.text(formatCurrencyBRL(stats.gastos));
            $ganhosEl.text(formatCurrencyBRL(stats.ganhos));
            
            const saldoFormatado = formatCurrencyBRL(stats.saldo);
            $saldoEl.text(saldoFormatado);

            $saldoEl.removeClass('positive negative');
            
            if (stats.saldo > 0) {
                $saldoEl.addClass('positive');
                $saldoEl.text('+' + saldoFormatado);
            } else if (stats.saldo < 0) {
                $saldoEl.addClass('negative');
            }

        } catch (error) {
            console.error("Erro ao carregar estatísticas:", error);
            Swal.fire('Erro!', 'Não foi possível carregar seu resumo financeiro.', 'error');
        }
    }

    // Carrega os dados do gráfico
    async function loadDashboardWidgets() {
        if (!extractUserId) return;

        try {
            const widgets = await $.ajax({
                type: 'GET',
                url: `/api/dashboard-widgets?userId=${extractUserId}`
            });

            const $biggestExpenseEl = $('.card-summary .summary-details p');

            if (widgets.biggestExpense && widgets.biggestExpense.value > 0) {
                const description = widgets.biggestExpense.description || "Gasto";
                const value = formatCurrencyBRL(widgets.biggestExpense.value);
                $biggestExpenseEl.html(`${description}: <span>${value}</span>`);
            } else {
                $biggestExpenseEl.text('Nenhum gasto registrado este mês.');
            }

            const currentMonthTotal = widgets.monthlyComparison.current || 0;
            const previousMonthTotal = widgets.monthlyComparison.previous || 0;

            chart.updateSeries([previousMonthTotal, currentMonthTotal]);

        } catch (error) {
            console.error("Erro ao carregar widgets do dashboard:", error);
        }
    }

    // Cria a lista de transações na tela do extrato.
    function renderExtractTransactions(transactions) {
        if (extractCurrentPage === 0 && transactions.length === 0) {
            $extractEmptyState.css('display', 'flex');
            $extractList.hide();

            $loadMoreContainer.hide();
            return;
        }

        $loadMoreContainer.css('display', 'block');

        if (transactions.length < extractLimit) {
            $loadMoreButton.prop('disabled', true).text('Não há mais transações');
        }

        $extractEmptyState.hide();
        $extractList.show();

        transactions.forEach(item => {
            const tipo = item.HIS_TYPE;
            const valor = parseFloat(item.HIS_VALUE);
            const tag = item.HIS_TAG.toLowerCase();

            const classType = tipo === 'ganho' ? 'income' : 'expense';
            
            // Lógica de ícones
            let icon = 'fa-question-circle';

            if (tipo === 'ganho') {
                icon = 'fa-dollar-sign';
                if (tag === 'salario') icon = 'fa-dollar-sign';
                if (tag === 'freelance') icon = 'fa-briefcase';
                if (tag === 'venda') icon = 'fa-tags';

            } else {
                icon = 'fa-shopping-cart';
                if (tag === 'alimentacao') icon = 'fa-utensils';
                if (tag === 'contas') icon = 'fa-bolt';
                if (tag === 'lazer') icon = 'fa-film';
                if (tag === 'transporte') icon = 'fa-car';
                if (tag === 'cartao') icon = 'fa-credit-card';
                if (tag === 'outras') icon = 'fa-shopping-basket';
            }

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
            
            $extractList.append(itemHtml); 
        });
    }

    // Busca transações da API com paginação para o extrato.
    async function loadExtractTransactions() {
        if (extractIsLoading || !extractUserId) return;
        
        extractIsLoading = true;
        $loadMoreButton.prop('disabled', true).text('Carregando...');

        const offset = extractCurrentPage * extractLimit;

        try {
            const response = await $.ajax({
                type: 'GET',
                url: `/api/transactions?userId=${extractUserId}&limit=${extractLimit}&offset=${offset}`
            });
            
            renderExtractTransactions(response.transactions);
            extractCurrentPage++;

        } catch (error) {
            console.error("Erro ao carregar extrato:", error);
            Swal.fire('Erro!', 'Não foi possível carregar seu extrato.', 'error');

        } finally {
            extractIsLoading = false;
            if ($loadMoreButton.text() === 'Carregando...') {
                 $loadMoreButton.prop('disabled', false).text('Carregar Mais');
            }
        }
    }

    // Gráfico de Pizza
    var pieChartOptions = {
        series: [0, 0], 
        labels: ['Gasto Mês Passado', 'Gasto Mês Atual'],
        chart: {
            type: 'pie', 
            height: 220 
        },
        colors: ['#2C787C', '#201F23'], 
        responsive: [{
            breakpoint: 480,
            options: {
                chart: {
                    width: 128
                },
                legend: {
                    position: 'bottom'
                }
            }
        }]
    };

    var chart = new ApexCharts(document.querySelector("#pie-chart"), pieChartOptions);
    chart.render();

    $loadMoreButton.on('click', function() {
        loadExtractTransactions();
    });

    $loadMoreButton.on('click', function() {
        loadExtractTransactions();
    });

    $('#btn-logout').on('click', function(e) {
        e.preventDefault();
        localStorage.removeItem('user');
        window.location.href = '/auth/login.html';
    });

    if (initializeUser()) {
        loadStats();
        loadExtractTransactions(); 
        loadDashboardWidgets();
    }

});