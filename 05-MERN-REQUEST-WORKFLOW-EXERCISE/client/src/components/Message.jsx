export default function Message({ type = 'info', text, list = [] }) {
  if (!text) return null

  return (
    <div className={`alert ${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <p>{text}</p>
      {list.length > 0 && (
        <ul>
          {list.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
