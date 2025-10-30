$(document).ready(function() {
    $('#login-form').on('submit', async function(e) {
        e.preventDefault(); 

        const email = $('#email').val();
        const senha = $('#senha').val();

        try {
            const response = await $.ajax({
                type: 'POST',
                url: '/api/login', 
                contentType: 'application/json',
                data: JSON.stringify({ email, senha }),
            });

            if (response.user) {
                localStorage.setItem('user', JSON.stringify(response.user));
            }

            await Swal.fire({
                title: 'Sucesso!',
                text: response.message,
                icon: 'success',
                timer: 1500,
                showConfirmButton: false
            });

            window.location.href = '/index.html';

        } catch (error) {
            localStorage.removeItem('user');
            
            const errorMessage = error.responseJSON ? error.responseJSON.message : 'Erro ao conectar-se ao servidor.';
            Swal.fire({
                title: 'Erro!',
                text: errorMessage,
                icon: 'error',
                confirmButtonText: 'Tentar Novamente'
            });
        }
    });
});