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

  // data stores
  let patients = [], doctors = [], appointments = [];

  function saveData(){
    try{ localStorage.setItem('hms_data', JSON.stringify({patients,doctors,appointments})); }
    catch(e){ console.error('Save failed', e); }
  }

  function loadData(){
    try{
      const raw = localStorage.getItem('hms_data');
      if(raw){
        const obj = JSON.parse(raw);
        patients = obj.patients || [];
        doctors = obj.doctors || [];
        appointments = obj.appointments || [];
      }
    }catch(e){ console.error('Load failed', e); }
  }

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

  function generateId(){
    return 'P' + Date.now().toString().slice(-6);
  }

  const addPatientForm = document.getElementById('addPatientForm');
  const patientsTableBody = document.querySelector('#patientsTable tbody');

  function renderPatients(){
    const term = (document.getElementById('patientsSearch')?.value || '').toLowerCase();
    patientsTableBody.innerHTML = '';
    patients.filter(p=>{
      if(!term) return true;
      return [p.id,p.name,p.contact,p.condition,(p.age||'')].join(' ').toLowerCase().includes(term);
    }).forEach(p=>{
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
    if(age && (isNaN(age) || Number(age) < 0)){ alert('Age must be a positive number'); return; }
    const gender = document.getElementById('pGender').value;
    const contact = document.getElementById('pContact').value.trim();
    if(contact && !/^[0-9+\-()\s]{6,}$/.test(contact)){ alert('Contact looks invalid'); return; }
    const condition = document.getElementById('pCondition').value.trim();

    const patient = {
      id: generateId(),
      name, age, gender, contact, condition
    };
    patients.push(patient);
    saveData();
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
      saveData();
      renderPatients();
    }
    // edit functionality will be added in later steps
  });

  // Doctor management (Step 4)

  function generateDocId(){
    return 'D' + Date.now().toString().slice(-6);
  }

  const addDoctorForm = document.getElementById('addDoctorForm');
  const doctorsTableBody = document.querySelector('#doctorsTable tbody');

  function renderDoctors(){
    const term = (document.getElementById('doctorsSearch')?.value || '').toLowerCase();
    doctorsTableBody.innerHTML = '';
    doctors.filter(d=>{
      if(!term) return true;
      return [d.id,d.name,d.specialty,d.contact].join(' ').toLowerCase().includes(term);
    }).forEach(d=>{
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
    if(contact && !/^[0-9+\-()\s]{6,}$/.test(contact)){ alert('Contact looks invalid'); return; }
    const availability = document.getElementById('dAvailability').value;

    const doctor = { id: generateDocId(), name, specialty, contact, availability };
    doctors.push(doctor);
    saveData();
    renderDoctors();
    addDoctorForm.reset();
  });

  doctorsTableBody?.addEventListener('click',(e)=>{
    const btn = e.target.closest('button');
    if(!btn) return;
    const id = btn.dataset.id;
    if(btn.classList.contains('del')){
      doctors = doctors.filter(d=>d.id !== id);
      saveData();
      renderDoctors();
    }
  });

  // keep appointment selects in sync
  function updateAppointmentSelects(){
    const pSelect = document.getElementById('aPatient');
    const dSelect = document.getElementById('aDoctor');
    if(pSelect){
      pSelect.innerHTML = '<option value="">-- Select Patient --</option>' + patients.map(p=>`<option value="${p.id}">${p.name} (${p.id})</option>`).join('');
    }
    if(dSelect){
      dSelect.innerHTML = '<option value="">-- Select Doctor --</option>' + doctors.map(d=>`<option value="${d.id}">${d.name} (${d.id})</option>`).join('');
    }
  }

  // debounce helper
  function debounce(fn, wait=250){
    let t;
    return (...args)=>{ clearTimeout(t); t = setTimeout(()=>fn(...args), wait); };
  }

  // wire search/filter inputs
  const pSearch = document.getElementById('patientsSearch');
  const dSearch = document.getElementById('doctorsSearch');
  const aSearch = document.getElementById('appointmentsSearch');
  const aStatus = document.getElementById('filterAppointmentStatus');
  const aDate = document.getElementById('filterAppointmentDate');
  if(pSearch) pSearch.addEventListener('input', debounce(()=>renderPatients()));
  if(dSearch) dSearch.addEventListener('input', debounce(()=>renderDoctors()));
  if(aSearch) aSearch.addEventListener('input', debounce(()=>renderAppointments()));
  if(aStatus) aStatus.addEventListener('change', ()=>renderAppointments());
  if(aDate) aDate.addEventListener('change', ()=>renderAppointments());

  // ensure selects update when patients/doctors change
  const origRenderPatients = renderPatients;
  renderPatients = function(){ origRenderPatients(); updateAppointmentSelects(); };
  const origRenderDoctors = renderDoctors;
  renderDoctors = function(){ origRenderDoctors(); updateAppointmentSelects(); };

  // Appointment management (Step 5)

  function generateAppId(){
    return 'A' + Date.now().toString().slice(-6);
  }

  const addAppointmentForm = document.getElementById('addAppointmentForm');
  const appointmentsTableBody = document.querySelector('#appointmentsTable tbody');

  function renderAppointments(){
    const statusFilter = document.getElementById('filterAppointmentStatus')?.value || 'all';
    const dateFilter = document.getElementById('filterAppointmentDate')?.value || '';
    const term = (document.getElementById('appointmentsSearch')?.value || '').toLowerCase();
    appointmentsTableBody.innerHTML = '';
    appointments.filter(a=>{
      if(statusFilter !== 'all' && a.status !== statusFilter) return false;
      if(dateFilter && a.date !== dateFilter) return false;
      if(term){
        return [a.id,a.patientName,a.doctorName,a.reason,a.date,a.time].join(' ').toLowerCase().includes(term);
      }
      return true;
    }).forEach(a=>{
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${a.id}</td>
        <td>${a.patientName}</td>
        <td>${a.doctorName}</td>
        <td>${a.date}</td>
        <td>${a.time}</td>
        <td><span class="badge ${a.status.toLowerCase()}">${a.status}</span></td>
        <td class="actions">
          <button class="complete" data-id="${a.id}">Complete</button>
          <button class="del" data-id="${a.id}">Delete</button>
        </td>
      `;
      appointmentsTableBody.appendChild(tr);
    });
    // update dashboard appointmentsToday count
    const today = new Date().toISOString().slice(0,10);
    dashboardData.appointmentsToday = appointments.filter(a=>a.date === today && a.status==='Scheduled').length;
    renderDashboardCards(dashboardData);
  }

  addAppointmentForm?.addEventListener('submit',(e)=>{
    e.preventDefault();
    const patientId = document.getElementById('aPatient').value;
    const doctorId = document.getElementById('aDoctor').value;
    const date = document.getElementById('aDate').value;
    const time = document.getElementById('aTime').value;
    const reason = document.getElementById('aReason').value.trim();
    if(!patientId || !doctorId || !date || !time){ alert('Please fill patient, doctor, date and time'); return; }

    // date/time validation: not in the past
    const dt = new Date(date + 'T' + time);
    const now = new Date();
    if(dt < now){ alert('Appointment date/time cannot be in the past'); return; }

    const patient = patients.find(p=>p.id===patientId);
    const doctor = doctors.find(d=>d.id===doctorId);
    const appointment = {
      id: generateAppId(), patientId, doctorId,
      patientName: patient?patient.name:'Unknown',
      doctorName: doctor?doctor.name:'Unknown',
      date, time, reason, status: 'Scheduled'
    };
    appointments.push(appointment);
    saveData();
    renderAppointments();
    addAppointmentForm.reset();
  });

  appointmentsTableBody?.addEventListener('click',(e)=>{
    const btn = e.target.closest('button');
    if(!btn) return;
    const id = btn.dataset.id;
    if(btn.classList.contains('del')){
      appointments = appointments.filter(a=>a.id !== id);
      saveData();
      renderAppointments();
    }
    if(btn.classList.contains('complete')){
      appointments = appointments.map(a=> a.id===id ? {...a, status:'Completed'} : a);
      saveData();
      renderAppointments();
    }
  });

  // load persisted data and initial render
  loadData();
  renderPatients();
  renderDoctors();
  updateAppointmentSelects();
  renderAppointments();
});
