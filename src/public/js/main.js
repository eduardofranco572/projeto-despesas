$(document).ready(function() {
    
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

    // Função para formatar o valor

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
        
        // Reseta os formulários
        $('#expense-form')[0].reset();
        $('#income-form')[0].reset();
        $('.money-mask').val('');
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


    // Submissão dos Formularios
    $('#expense-form').on('submit', function(e) {
        e.preventDefault();
        
        const valorFormatado = $('#expense-valor').val();
        const valor = parseFloat(valorFormatado.replace(/\./g, '').replace(',', '.'));

        const descricao = $('#expense-descricao').val();
        const categoria = $('#expense-categoria').val();
        const data = $('#expense-data').val();

        console.log('Novo Gasto:', { valor, descricao, categoria, data });
    });

    $('#income-form').on('submit', function(e) {
        e.preventDefault();
    
        const valorFormatado = $('#income-valor').val();
        const valor = parseFloat(valorFormatado.replace(/\./g, '').replace(',', '.'));
        
        const descricao = $('#income-descricao').val();
        const categoria = $('#income-categoria').val();
        const data = $('#income-data').val();

        console.log('Novo Ganho:', { valor, descricao, categoria, data });

        // Ex: Fechar o modal após o sucesso
        // closeModalAndReset($('#modal-income'));
    });

    const choicesConfig = {
        searchEnabled: false,
        itemSelectText: 'Selecionar',
        shouldSort: false, 
        allowHTML: false,
    };

    const expenseSelect = new Choices('#expense-categoria', choicesConfig);
    
    const incomeSelect = new Choices('#income-categoria', choicesConfig);

});