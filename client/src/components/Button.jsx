function Button({children, type= 'button', variant='primary', ...props}){
    return (
        <button type={type} className={`${variant}-button`} {...props}>
            {children}
        </button>
    )
}

export default Button