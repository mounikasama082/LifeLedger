function Input({ id, label, type = 'text', placeholder, ...rest }) {
  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        {...rest}
      />
    </div>
  )
}

export default Input
