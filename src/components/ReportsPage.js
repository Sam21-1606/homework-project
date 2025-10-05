// components/ReportsPage.js
import React, { useEffect, useState } from 'react';
import API from '../api';

function SearchBar({ onSearch }) {
  const [q, setQ] = useState('');
  return (
    <form onSubmit={(e)=>{e.preventDefault(); onSearch({ q });}} className="mb-3 d-flex gap-2">
      <input className="form-control" placeholder="search (course, topic, lecturer, class)" value={q} onChange={e=>setQ(e.target.value)} />
      <button className="btn btn-outline-primary" type="submit">Search</button>
    </form>
  );
}

export default function ReportsPage({ user }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formVisible, setFormVisible] = useState(false);
  const [filters, setFilters] = useState({});
  const [success, setSuccess] = useState(null);

  const fetchReports = async (params = {}) => {
    setLoading(true);
    try {
      const res = await API.get('/reports', { params });
      setReports(res.data);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  };

  useEffect(()=>{ fetchReports(); }, []);

  const handleSearch = (params) => {
    setFilters(params);
    fetchReports(params);
  };

  const exportExcel = async () => {
    try {
      const params = filters;
      const res = await API.get('/reports/export/excel', { params, responseType: 'blob' });
      const blob = new Blob([res.data], { type: res.headers['content-type'] });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `reports_${Date.now()}.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Export failed');
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3>Reports</h3>
        <div>
          {user && ['lecturer','prl','pl'].includes(user.role) && <button className="btn btn-success me-2" onClick={()=>setFormVisible(!formVisible)}>{formVisible ? 'Close Form' : 'New Report'}</button>}
          <button className="btn btn-outline-secondary" onClick={exportExcel}>Export to Excel</button>
        </div>
      </div>

      <SearchBar onSearch={handleSearch} />

      {formVisible && <ReportForm onSaved={(msg)=>{ setSuccess(msg); setFormVisible(false); fetchReports(filters); }} />}

      {success && <div className="alert alert-success">{success}</div>}

      {loading ? <div>Loading...</div> :
        <table className="table table-striped">
          <thead>
            <tr>
              <th>Date</th><th>Course</th><th>Code</th><th>Lecturer</th><th>Present/Registered</th><th>Topic</th>
            </tr>
          </thead>
          <tbody>
            {reports.map(r => (
              <tr key={r.id}>
                <td>{new Date(r.date_of_lecture).toLocaleDateString()}</td>
                <td>{r.course_name}</td>
                <td>{r.course_code}</td>
                <td>{r.lecturer_name}</td>
                <td>{r.actual_students_present}/{r.total_registered_students}</td>
                <td style={{maxWidth:300}}>{r.topic_taught}</td>
              </tr>
            ))}
          </tbody>
        </table>
      }
    </div>
  );
}

function ReportForm({ onSaved }) {
  const initial = {
    faculty_name:'', class_name:'', week_of_reporting:'', date_of_lecture:'', course_name:'', course_code:'',
    lecturer_name:'', actual_students_present:0, total_registered_students:0, venue:'', scheduled_time:'', topic_taught:'',
    learning_outcomes:'', lecturer_recommendation:''
  };
  const [data, setData] = useState(initial);
  const [err, setErr] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setErr(null);
    try {
      await API.post('/reports', data);
      onSaved('Report saved');
      setData(initial);
    } catch (error) {
      setErr(error.response?.data?.message || 'Save failed');
    }
  };

  return (
    <div className="card p-3 mb-3">
      <h5>New Report</h5>
      {err && <div className="alert alert-danger">{err}</div>}
      <form onSubmit={submit}>
        <div className="row">
          <div className="col-md-6 mb-2"><label>Faculty Name</label><input className="form-control" value={data.faculty_name} onChange={e=>setData({...data, faculty_name:e.target.value})} required/></div>
          <div className="col-md-6 mb-2"><label>Class Name</label><input className="form-control" value={data.class_name} onChange={e=>setData({...data, class_name:e.target.value})} required/></div>
        </div>

        <div className="row">
          <div className="col-md-4 mb-2"><label>Week of Reporting</label><input className="form-control" value={data.week_of_reporting} onChange={e=>setData({...data, week_of_reporting:e.target.value})} /></div>
          <div className="col-md-4 mb-2"><label>Date of Lecture</label><input type="date" className="form-control" value={data.date_of_lecture} onChange={e=>setData({...data, date_of_lecture:e.target.value})} required/></div>
          <div className="col-md-4 mb-2"><label>Venue</label><input className="form-control" value={data.venue} onChange={e=>setData({...data, venue:e.target.value})} /></div>
        </div>

        <div className="row">
          <div className="col-md-6 mb-2"><label>Course Name</label><input className="form-control" value={data.course_name} onChange={e=>setData({...data, course_name:e.target.value})} required/></div>
          <div className="col-md-6 mb-2"><label>Course Code</label><input className="form-control" value={data.course_code} onChange={e=>setData({...data, course_code:e.target.value})} /></div>
        </div>

        <div className="row">
          <div className="col-md-6 mb-2"><label>Lecturer's Name</label><input className="form-control" value={data.lecturer_name} onChange={e=>setData({...data, lecturer_name:e.target.value})} required/></div>
          <div className="col-md-3 mb-2"><label>Actual Students Present</label><input className="form-control" type="number" min="0" value={data.actual_students_present} onChange={e=>setData({...data, actual_students_present:parseInt(e.target.value||0)})} /></div>
          <div className="col-md-3 mb-2"><label>Total Registered Students</label><input className="form-control" type="number" min="0" value={data.total_registered_students} onChange={e=>setData({...data, total_registered_students:parseInt(e.target.value||0)})} /></div>
        </div>

        <div className="mb-2"><label>Scheduled Lecture Time</label><input className="form-control" value={data.scheduled_time} onChange={e=>setData({...data, scheduled_time:e.target.value})} /></div>
        <div className="mb-2"><label>Topic Taught</label><input className="form-control" value={data.topic_taught} onChange={e=>setData({...data, topic_taught:e.target.value})} /></div>
        <div className="mb-2"><label>Learning Outcomes</label><textarea className="form-control" value={data.learning_outcomes} onChange={e=>setData({...data, learning_outcomes:e.target.value})} rows="3"></textarea></div>
        <div className="mb-2"><label>Lecturer's Recommendation</label><textarea className="form-control" value={data.lecturer_recommendation} onChange={e=>setData({...data, lecturer_recommendation:e.target.value})} rows="2"></textarea></div>

        <button className="btn btn-primary">Save Report</button>
      </form>
    </div>
  );
}
