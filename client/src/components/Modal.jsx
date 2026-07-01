function Modal({ title, children }) {
  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <h2>{title}</h2>
        <div>{children}</div>
      </div>
    </div>
  )
}

export default Modal