import "../styles/form.scss";

const FormGroup = ({label, type, id, placeholder, name,value,onChange}) => {
  return (
    <div className="form-group">
        <label htmlFor={id}>{label}</label>
        <input
        value={value}
        onChange={onChange}
        type={type} id={id} placeholder={placeholder} name={name} required />
    </div>
  )
}

export default FormGroup
