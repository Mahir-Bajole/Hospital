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

  // Dashboard initial data (will be dynamic later)
  const dashboardData = {
    totalPatients: 1248,
    totalDoctors: 92,
    appointmentsToday: 37,
    availableBeds: 48
  };

  function renderDashboardCards(data){
    document.getElementById('totalPatients').textContent = data.totalPatients;
    document.getElementById('totalDoctors').textContent = data.totalDoctors;
    document.getElementById('appointmentsToday').textContent = data.appointmentsToday;
    document.getElementById('availableBeds').textContent = data.availableBeds;
  }

  renderDashboardCards(dashboardData);

  // Patient management (Step 3)
  let patients = [];

  function generateId(){
    return 'P' + Date.now().toString().slice(-6);
  }

  const addPatientForm = document.getElementById('addPatientForm');
  const patientsTableBody = document.querySelector('#patientsTable tbody');

  function renderPatients(){
    patientsTableBody.innerHTML = '';
    patients.forEach(p=>{
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${p.id}</td>
        <td>${p.name}</td>
        <td>${p.age||''}</td>
        <td>${p.gender||''}</td>
        <td>${p.contact||''}</td>
        <td>${p.condition||''}</td>
        <td class="actions">
          <button class="edit" data-id="${p.id}">Edit</button>
          <button class="del" data-id="${p.id}">Delete</button>
        </td>
      `;
      patientsTableBody.appendChild(tr);
    });
    // update dashboard count
    dashboardData.totalPatients = patients.length;
    renderDashboardCards(dashboardData);
  }

  addPatientForm?.addEventListener('submit',(e)=>{
    e.preventDefault();
    const name = document.getElementById('pName').value.trim();
    if(!name){ alert('Name is required'); return; }
    const age = document.getElementById('pAge').value;
    const gender = document.getElementById('pGender').value;
    const contact = document.getElementById('pContact').value.trim();
    const condition = document.getElementById('pCondition').value.trim();

    const patient = {
      id: generateId(),
      name, age, gender, contact, condition
    };
    patients.push(patient);
    renderPatients();
    addPatientForm.reset();
  });

  // event delegation for delete
  patientsTableBody?.addEventListener('click',(e)=>{
    const btn = e.target.closest('button');
    if(!btn) return;
    const id = btn.dataset.id;
    if(btn.classList.contains('del')){
      patients = patients.filter(p=>p.id !== id);
      renderPatients();
    }
    // edit functionality will be added in later steps
  });

  // Doctor management (Step 4)
  let doctors = [];

  function generateDocId(){
    return 'D' + Date.now().toString().slice(-6);
  }

  const addDoctorForm = document.getElementById('addDoctorForm');
  const doctorsTableBody = document.querySelector('#doctorsTable tbody');

  function renderDoctors(){
    doctorsTableBody.innerHTML = '';
    doctors.forEach(d=>{
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${d.id}</td>
        <td>${d.name}</td>
        <td>${d.specialty||''}</td>
        <td>${d.contact||''}</td>
        <td>${d.availability||''}</td>
        <td class="actions">
          <button class="edit" data-id="${d.id}">Edit</button>
          <button class="del" data-id="${d.id}">Delete</button>
        </td>
      `;
      doctorsTableBody.appendChild(tr);
    });
    dashboardData.totalDoctors = doctors.length;
    renderDashboardCards(dashboardData);
  }

  addDoctorForm?.addEventListener('submit',(e)=>{
    e.preventDefault();
    const name = document.getElementById('dName').value.trim();
    if(!name){ alert('Name is required'); return; }
    const specialty = document.getElementById('dSpecialty').value.trim();
    const contact = document.getElementById('dContact').value.trim();
    const availability = document.getElementById('dAvailability').value;

    const doctor = { id: generateDocId(), name, specialty, contact, availability };
    doctors.push(doctor);
    renderDoctors();
    addDoctorForm.reset();
  });

  doctorsTableBody?.addEventListener('click',(e)=>{
    const btn = e.target.closest('button');
    if(!btn) return;
    const id = btn.dataset.id;
    if(btn.classList.contains('del')){
      doctors = doctors.filter(d=>d.id !== id);
      renderDoctors();
    }
  });
});
