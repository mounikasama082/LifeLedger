function Card({ children, id, ...rest }) {
    return <div className="dashboard-card" id={id} {...rest}>{children} </div>
}

export default Card