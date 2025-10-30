$(document).ready(function() {
    
    // Opções do Gráfico PIE
    var pieChartOptions = {
        // Dados (série) - valores fixos para exemplo
        series: [440, 550], // Ex: R$ 440 Mês Passado, R$ 550 Mês Atual
        
        // Rótulos
        labels: ['Gasto Mês Passado', 'Gasto Mês Atual'],
        
        chart: {
            type: 'pie', // Tipo do gráfico
            height: 300 // Altura
        },
        // Cores (opcional, pode customizar)
        colors: ['#2C787C', '#201F23'], // Usando suas cores --green-color e --primary-color

        // Configurações responsivas (opcional, mas recomendado)
        responsive: [{
            breakpoint: 480,
            options: {
                chart: {
                    width: 250
                },
                legend: {
                    position: 'bottom'
                }
            }
        }]
    };

    // Cria e renderiza o gráfico
    var chart = new ApexCharts(document.querySelector("#pie-chart"), pieChartOptions);
    chart.render();

});