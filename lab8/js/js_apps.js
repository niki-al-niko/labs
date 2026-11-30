document.addEventListener('DOMContentLoaded', () => {
    const navLinks = document.querySelectorAll('#mainNavbar .nav-link');
    const navbarCollapse = document.getElementById('mainNavbar');

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.forEach(item => item.classList.remove('active'));
            link.classList.add('active');

            if (navbarCollapse && navbarCollapse.classList.contains('show')) {
                const bsCollapse = bootstrap.Collapse.getInstance(navbarCollapse);
                if (bsCollapse) {
                    bsCollapse.hide();
                }
            }
        });
    });
});
