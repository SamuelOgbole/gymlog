import { useState, useEffect } from 'react'
import { getActivities, createActivity, updateActivity, deleteActivity } from './api'

const WORKOUT_TYPES = ['cardio','chest','back','legs','abs','shoulders','arms','glutes','full body','hiit']
const MEAL_TIMES    = ['Breakfast','Lunch','Dinner','Snack','Pre-workout','Post-workout']

function getNow() {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0,16)
}

export default function App() {
  const [activities, setActivities] = useState([])
  const [editingId,  setEditingId]  = useState(null)
  const [message,    setMessage]    = useState('')
  const [msgType,    setMsgType]    = useState('success')

  const [samForm,  setSamForm]  = useState({ type:'', workout:'', note:'', meal_name:'', meal_time:'Breakfast', datetime: getNow() })
  const [joshForm, setJoshForm] = useState({ type:'', workout:'', note:'', meal_name:'', meal_time:'Breakfast', datetime: getNow() })
  const [editForm, setEditForm] = useState({})

  useEffect(() => { loadActivities() }, [])

  async function loadActivities() {
    try {
      const res = await getActivities()
      setActivities(res.data.data)
    } catch(e) {
      showMessage('Failed to load activities', 'error')
    }
  }

  function showMessage(msg, type = 'success') {
    setMessage(msg)
    setMsgType(type)
    setTimeout(() => setMessage(''), 3000)
  }

  async function handleSubmit(person, form, setForm) {
    if (!form.type)     return showMessage('Please select a type!', 'error')
    if (!form.datetime) return showMessage('Please select a date and time!', 'error')
    if (form.type === 'gym'  && !form.workout)   return showMessage('Please select a workout!', 'error')
    if (form.type === 'meal' && !form.meal_name) return showMessage('Please enter a meal name!', 'error')

    try {
      await createActivity({
        person,
        type:     form.type,
        workout:  form.workout   || null,
        note:     form.note      || null,
        meal_name: form.meal_name || null,
        meal_time: form.meal_time || null,
        activity_datetime: form.datetime,
      })
      showMessage(`Activity logged for ${person.charAt(0).toUpperCase() + person.slice(1)}! 🎉`)
      setForm({ type:'', workout:'', note:'', meal_name:'', meal_time:'Breakfast', datetime: getNow() })
      loadActivities()
    } catch(e) {
      showMessage('Failed to save activity', 'error')
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this activity?')) return
    try {
      await deleteActivity(id)
      showMessage('Activity deleted!')
      loadActivities()
    } catch(e) {
      showMessage('Failed to delete', 'error')
    }
  }

  function startEdit(activity) {
    setEditingId(activity.id)
    setEditForm({
      workout:   activity.workout   || '',
      note:      activity.note      || '',
      meal_name: activity.meal_name || '',
      meal_time: activity.meal_time || 'Breakfast',
      datetime:  new Date(new Date(activity.activity_datetime).getTime()
        - new Date().getTimezoneOffset() * 60000).toISOString().slice(0,16),
    })
  }

  async function handleUpdate() {
    try {
      await updateActivity(editingId, {
        workout:   editForm.workout   || null,
        note:      editForm.note      || null,
        meal_name: editForm.meal_name || null,
        meal_time: editForm.meal_time || null,
        activity_datetime: editForm.datetime,
      })
      showMessage('Activity updated! ✅')
      setEditingId(null)
      loadActivities()
    } catch(e) {
      showMessage('Failed to update', 'error')
    }
  }

  const samActivities  = activities.filter(a => a.person === 'samuel')
  const joshActivities = activities.filter(a => a.person === 'joshua')

  return (
    <div style={{ minHeight:'100vh', background:'#0a0a0f', color:'#f0f0f5', fontFamily:'sans-serif', padding:'16px' }}>

      {/* Header */}
      <div style={{ textAlign:'center', marginBottom:24, paddingTop:8 }}>
        <h1 style={{
          fontSize:'clamp(1.8rem, 5vw, 2.8rem)',
          background:'linear-gradient(90deg,#00e5a0,#ff6b35)',
          WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent',
          marginBottom:4
        }}>
          💪 GymLog
        </h1>
        <p style={{ color:'#6b6b80', fontSize:'clamp(0.8rem, 3vw, 1rem)' }}>Samuel & Joshua — Weekly Tracker</p>
        <p style={{ color:'#444', fontSize:'0.72rem', marginTop:4 }}>
          {new Date().toLocaleDateString('en-US', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}
        </p>
      </div>

      {/* Message Toast */}
      {message && (
        <div style={{
          background: msgType === 'error' ? '#2a0a0a' : '#0a2a1a',
          border: `1px solid ${msgType === 'error' ? '#ff4d6d' : '#00e5a0'}`,
          borderRadius:10, padding:'10px 20px', textAlign:'center',
          marginBottom:16, color: msgType === 'error' ? '#ff4d6d' : '#00e5a0',
          fontSize:'0.88rem', maxWidth:600, margin:'0 auto 16px',
        }}>
          {message}
        </div>
      )}

      {/* Two panels */}
      <div style={{
        display:'grid',
        gridTemplateColumns:'repeat(auto-fit, minmax(320px, 1fr))',
        gap:16,
        maxWidth:1200,
        margin:'0 auto',
      }}>
        <PersonPanel
          person="samuel" color="#00e5a0"
          form={samForm} setForm={setSamForm}
          activities={samActivities}
          onSubmit={() => handleSubmit('samuel', samForm, setSamForm)}
          onDelete={handleDelete} onEdit={startEdit}
          editingId={editingId} editForm={editForm}
          setEditForm={setEditForm} onUpdate={handleUpdate}
          onCancelEdit={() => setEditingId(null)}
        />
        <PersonPanel
          person="joshua" color="#ff6b35"
          form={joshForm} setForm={setJoshForm}
          activities={joshActivities}
          onSubmit={() => handleSubmit('joshua', joshForm, setJoshForm)}
          onDelete={handleDelete} onEdit={startEdit}
          editingId={editingId} editForm={editForm}
          setEditForm={setEditForm} onUpdate={handleUpdate}
          onCancelEdit={() => setEditingId(null)}
        />
      </div>
    </div>
  )
}

function PersonPanel({ person, color, form, setForm, activities, onSubmit, onDelete, onEdit, editingId, editForm, setEditForm, onUpdate, onCancelEdit }) {

  const now     = new Date()
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
  const weekGym = activities.filter(a => a.type === 'gym' && new Date(a.activity_datetime) >= weekAgo).length

  return (
    <div style={{ background:'#16161f', borderRadius:16, border:'1px solid #252535', overflow:'hidden' }}>

      {/* Panel Header */}
      <div style={{ padding:'14px 16px', borderBottom:'1px solid #252535', display:'flex', alignItems:'center', gap:12, background:'#111118' }}>
        <div style={{
          width:42, height:42, borderRadius:'50%', background:color,
          display:'flex', alignItems:'center', justifyContent:'center',
          color:'#000', fontWeight:700, fontSize:'1.1rem', flexShrink:0,
        }}>
          {person[0].toUpperCase()}
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontWeight:700, fontSize:'1.1rem', color }}>
            {person.charAt(0).toUpperCase() + person.slice(1)}
          </div>
          <div style={{ fontSize:'0.72rem', color:'#6b6b80' }}>Goal: 4 gym sessions / week</div>
        </div>
        <div style={{ textAlign:'right' }}>
          <div style={{ fontSize:'1.5rem', fontWeight:700, color, lineHeight:1 }}>{weekGym}/4</div>
          <div style={{ fontSize:'0.6rem', color:'#6b6b80', textTransform:'uppercase', letterSpacing:1 }}>This Week</div>
        </div>
      </div>

      {/* Progress Dots */}
      <div style={{ display:'flex', alignItems:'center', gap:6, padding:'10px 16px', background:'#0d0d15', borderBottom:'1px solid #252535' }}>
        <span style={{ fontSize:'0.65rem', color:'#6b6b80', marginRight:4 }}>Progress:</span>
        {[0,1,2,3].map(i => (
          <div key={i} style={{
            height:8, flex:1, borderRadius:4,
            background: i < weekGym ? color : '#252535',
            transition:'background 0.3s',
          }} />
        ))}
      </div>

      {/* Log Form */}
      <div style={{ padding:'14px 16px', borderBottom:'1px solid #252535', background:'#111118' }}>
        <div style={{ fontSize:'0.68rem', color:'#6b6b80', textTransform:'uppercase', letterSpacing:1, marginBottom:10 }}>
          + Log Activity
        </div>

        {/* Date + Type */}
        <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:8 }}>
          <input type="datetime-local" value={form.datetime}
            onChange={e => setForm(f => ({...f, datetime: e.target.value}))}
            style={inputStyle} />
          <select value={form.type}
            onChange={e => setForm(f => ({...f, type: e.target.value}))}
            style={inputStyle}>
            <option value="">— Select Type —</option>
            <option value="gym">🏋️ Gym Session</option>
            <option value="meal">🍽️ Meal</option>
          </select>
        </div>

        {/* Gym fields */}
        {form.type === 'gym' && (
          <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:8 }}>
            <select value={form.workout}
              onChange={e => setForm(f => ({...f, workout: e.target.value}))}
              style={inputStyle}>
              <option value="">— Select Workout Type —</option>
              {WORKOUT_TYPES.map(w => (
                <option key={w} value={w}>{w.charAt(0).toUpperCase() + w.slice(1)}</option>
              ))}
            </select>
            <input placeholder="Notes (optional)…" value={form.note}
              onChange={e => setForm(f => ({...f, note: e.target.value}))}
              style={inputStyle} />
          </div>
        )}

        {/* Meal fields */}
        {form.type === 'meal' && (
          <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:8 }}>
            <input placeholder="Meal name e.g. Rice and Chicken…" value={form.meal_name}
              onChange={e => setForm(f => ({...f, meal_name: e.target.value}))}
              style={inputStyle} />
            <select value={form.meal_time}
              onChange={e => setForm(f => ({...f, meal_time: e.target.value}))}
              style={inputStyle}>
              {MEAL_TIMES.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        )}

        <button onClick={onSubmit}
          style={{ ...btnStyle, background:color, color:'#000', width:'100%', fontSize:'0.85rem', padding:'11px' }}>
          + Log Activity
        </button>
      </div>

      {/* Entries List */}
      <div style={{ padding:'12px 16px', maxHeight:420, overflowY:'auto' }}>
        {activities.length === 0 && (
          <div style={{ textAlign:'center', color:'#6b6b80', padding:'28px 0', fontSize:'0.85rem' }}>
            <div style={{ fontSize:'2rem', marginBottom:8 }}>🏋️</div>
            No entries yet. Log your first session!
          </div>
        )}

        {activities.map(a => (
          <div key={a.id}>
            {editingId === a.id ? (
              /* EDIT FORM */
              <div style={{ background:'#0a0a0f', border:`1px solid ${color}`, borderRadius:10, padding:12, marginBottom:8 }}>
                <div style={{ fontSize:'0.68rem', color, marginBottom:8, textTransform:'uppercase', letterSpacing:1 }}>Editing Entry</div>
                <input type="datetime-local" value={editForm.datetime}
                  onChange={e => setEditForm(f => ({...f, datetime: e.target.value}))}
                  style={{...inputStyle, marginBottom:6}} />
                {a.type === 'gym' && <>
                  <select value={editForm.workout}
                    onChange={e => setEditForm(f => ({...f, workout: e.target.value}))}
                    style={{...inputStyle, marginBottom:6}}>
                    {WORKOUT_TYPES.map(w => <option key={w} value={w}>{w.charAt(0).toUpperCase() + w.slice(1)}</option>)}
                  </select>
                  <input placeholder="Notes…" value={editForm.note}
                    onChange={e => setEditForm(f => ({...f, note: e.target.value}))}
                    style={{...inputStyle, marginBottom:6}} />
                </>}
                {a.type === 'meal' && <>
                  <input placeholder="Meal name…" value={editForm.meal_name}
                    onChange={e => setEditForm(f => ({...f, meal_name: e.target.value}))}
                    style={{...inputStyle, marginBottom:6}} />
                  <select value={editForm.meal_time}
                    onChange={e => setEditForm(f => ({...f, meal_time: e.target.value}))}
                    style={{...inputStyle, marginBottom:6}}>
                    {MEAL_TIMES.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </>}
                <div style={{ display:'flex', gap:8, marginTop:4 }}>
                  <button onClick={onUpdate}
                    style={{...btnStyle, background:color, color:'#000', flex:1}}>
                    ✅ Save
                  </button>
                  <button onClick={onCancelEdit}
                    style={{...btnStyle, background:'#252535', color:'#f0f0f5', flex:1}}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              /* ENTRY CARD */
              <div style={{
                background:'#0d0d15', border:'1px solid #252535', borderRadius:10,
                padding:12, marginBottom:8, display:'flex', alignItems:'flex-start', gap:10,
              }}>
                <div style={{
                  width:36, height:36, borderRadius:8, flexShrink:0,
                  background: a.type === 'gym' ? `${color}22` : '#a78bfa22',
                  display:'flex', alignItems:'center', justifyContent:'center',
                  fontSize:'1.1rem',
                }}>
                  {a.type === 'gym' ? '🏋️' : '🍽️'}
                </div>

                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontWeight:600, color: a.type === 'gym' ? color : '#a78bfa', fontSize:'0.9rem' }}>
                    {a.type === 'gym'
                      ? (a.workout || '').charAt(0).toUpperCase() + (a.workout || '').slice(1)
                      : a.meal_name}
                    <span style={{
                      marginLeft:6, fontSize:'0.6rem',
                      background: a.type === 'gym' ? `${color}22` : '#a78bfa22',
                      color: a.type === 'gym' ? color : '#a78bfa',
                      padding:'2px 7px', borderRadius:10, verticalAlign:'middle',
                    }}>
                      {a.type === 'gym' ? 'GYM' : a.meal_time}
                    </span>
                  </div>
                  <div style={{ fontSize:'0.72rem', color:'#6b6b80', marginTop:3 }}>
                    🕐 {new Date(a.activity_datetime).toLocaleString('en-US', {
                      weekday:'short', month:'short', day:'numeric',
                      hour:'2-digit', minute:'2-digit'
                    })}
                  </div>
                  {a.note && (
                    <div style={{ fontSize:'0.78rem', marginTop:4, color:'#aaa', background:'#16161f', padding:'4px 8px', borderRadius:6 }}>
                      📝 {a.note}
                    </div>
                  )}
                </div>

                <div style={{ display:'flex', flexDirection:'column', gap:4, flexShrink:0 }}>
                  <button onClick={() => onEdit(a)}
                    style={{ background:'#1a1a2a', border:'1px solid #252535', color:'#aaa', borderRadius:6, padding:'5px 8px', cursor:'pointer', fontSize:'0.8rem' }}>
                    ✏️
                  </button>
                  <button onClick={() => onDelete(a.id)}
                    style={{ background:'#1a0a0a', border:'1px solid #3a1a1a', color:'#ff4d6d', borderRadius:6, padding:'5px 8px', cursor:'pointer', fontSize:'0.8rem' }}>
                    🗑️
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Stats Footer */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', borderTop:'1px solid #252535', background:'#0d0d15' }}>
        <StatBox
          val={activities.filter(a => a.type === 'gym').length}
          label="Total Gym" color={color} />
        <StatBox
          val={activities.filter(a => a.type === 'meal').length}
          label="Meals" color="#a78bfa" />
        <StatBox
          val={(() => {
            const counts = {}
            activities.filter(a => a.type === 'gym').forEach(a => { counts[a.workout] = (counts[a.workout]||0)+1 })
            const top = Object.entries(counts).sort((a,b) => b[1]-a[1])[0]
            return top ? top[0] : '—'
          })()}
          label="Fav Workout" color={color} />
      </div>
    </div>
  )
}

function StatBox({ val, label, color }) {
  return (
    <div style={{ textAlign:'center', padding:'12px 8px' }}>
      <div style={{ fontWeight:700, fontSize:'1rem', color, textTransform:'uppercase', fontSize:'0.9rem' }}>{val}</div>
      <div style={{ fontSize:'0.6rem', color:'#6b6b80', textTransform:'uppercase', letterSpacing:1, marginTop:2 }}>{label}</div>
    </div>
  )
}

const inputStyle = {
  background:'#0a0a0f', border:'1px solid #252535', color:'#f0f0f5',
  padding:'9px 12px', borderRadius:8, fontSize:'0.85rem',
  fontFamily:'sans-serif', outline:'none', width:'100%',
}

const btnStyle = {
  padding:'9px 16px', borderRadius:8, border:'none',
  fontWeight:700, fontSize:'0.78rem', cursor:'pointer',
  transition:'opacity 0.15s',
}