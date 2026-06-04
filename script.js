document.addEventListener('DOMContentLoaded',()=>{
  const toggleBtn = document.getElementById('toggleBtn');
  const sidebar = document.getElementById('sidebar');
  const navLinks = document.querySelectorAll('.sidebar nav a');
  const sections = document.querySelectorAll('.section');

  toggleBtn.addEventListener('click',()=>{
    sidebar.classList.toggle('collapsed');
    document.body.classList.toggle('sidebar-collapsed');
  });

  navLinks.forEach(link=>{
    link.addEventListener('click',(e)=>{
      e.preventDefault();
      const target = link.dataset.section;
      navLinks.forEach(l=>l.parentElement.classList.remove('active'));
      link.parentElement.classList.add('active');
      sections.forEach(s=>s.classList.toggle('active', s.id===target));
    });
  });
});
