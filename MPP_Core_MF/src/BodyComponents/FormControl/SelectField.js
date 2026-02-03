import React from "react";
import Select from "react-select";
import get from "lodash.get";

const SelectField = ({
  field, // { name, value, onChange, onBlur }
  form: { touched, errors, setFieldValue, setFieldTouched },
  options,
  isDisabled,
  placeholder,license
}) => {
  const touchedField = get(touched, field.name);
  const errorMessage = get(errors, field.name);
  const hasError = touchedField && !!errorMessage;
  return (
    <>
      <Select
        name={field.name}
        options={options}
        // ✅ Match by _id when value is a full object
         value={
  options.find(
    (option) =>
      option.label === field.value ||
      option.value === field.value ||
      option.label === field.value?.label ||
      option.value === field.value?.value 
      // option.value?._id === field.value?._id
  ) || null
}

        // ✅ Store the full object into Formik
        onChange={(option) => license ? setFieldValue(field.name, option?.value || "") :setFieldValue(field.name, option)}
        onBlur={() => setFieldTouched(field.name, true)}
        isDisabled={isDisabled}
        placeholder={placeholder}
        getOptionLabel={(option) => option.label}
        getOptionValue={(option) => option.value._id}
        styles={{
          control: (base) => ({
            ...base,
            borderColor: hasError ? "#dc3545" : "#ced4da",
            "&:hover": { borderColor: "#80bdff" },
            boxShadow: "none",
          }),
        }}
      />

      {hasError && (
        <div style={{ color: "#dc3545", marginTop: "0.25rem" }}>
          {errorMessage}
        </div>
      )}
    </>
  );
};

export default SelectField;


