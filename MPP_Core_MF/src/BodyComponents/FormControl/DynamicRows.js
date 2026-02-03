
import React, { useEffect, useState } from "react";
import { Form, Row, Col } from "react-bootstrap";
import { FieldArray, Field, ErrorMessage, useFormikContext } from "formik";
import Select from "react-select";
import { fi } from "react-date-range/dist/locale";
import FormikTimeRangeField from "./FormikTimeRangeField";
import TimePickerComponent from "./TimePickerComponent";
import SelectField from "./SelectField";
import TextWithImageUpload from "./TextWithImageUpload";

// const safeKey = (str = '') =>
//   str.replace(/\./g, '#').replace(/\s+/g, '_');
// const safeKey = (str = '') =>
//   str.replace(/\s+/g, '_').replace(/\./g, '_');

const safeKey = (str = '') =>
  str.replace(/\./g, '#').replace(/\s+/g, '_').replace(/[()]/g, ''); // clean for parentheses


const DynamicRows = ({
  fieldName,
  SubFormGroup = [],
  // setFieldValue,
  sectionValues = {},
  // values,    // formik values object from parent form
  isReadOnly = false,
  // setFieldTouched,
  collectionName,
  description,
  token,
  RoleId,
  CompanyInformationId,
  InternalCollectionList,
  isFilterData,
  filterOption = [],
  rowData,
  scrollContainerRef,
  setErrors,
  handleBlur,
  validatioForFormsection
}) => {
   const { values, errors, touched, setFieldValue, setFieldTouched } =  useFormikContext();

    
    // console.log("DynamicRows", fieldName, "SubFormGroup",SubFormGroup, setFieldValue, sectionValues, collectionName, description, isFilterData, filterOption, rowData);
  // Separate controls
  const textBoxFields = SubFormGroup.filter(item => item.FormControlName === "TextBox");
  const dropdownFields = SubFormGroup.filter(item => item.FormControlName === "Dropdown");
  const dynamicTables = SubFormGroup.filter(item => item.FormControlName === "Dynamic Table");
  const labelTextFields = SubFormGroup.filter(item => item.FormControlName === "Label");
  const timePicker = SubFormGroup.filter(item => item.FormControlName === "TimePicker");

  const subFormFields = SubFormGroup.filter(item=> item.FormControlName === "SubFormFields")


  // Prepare initial formData for TextBox and DropDown controls
  const initialData = [...textBoxFields, ...dropdownFields].reduce((acc, item) => {
    const key = item.Properties.Description.replace(/\./g, "#");
    acc[key] = "";
    return acc;
  }, {});
  // console.log("initialData",initialData)

  // Initialize dynamic table data for each Dynamic Table control
  dynamicTables.forEach(table => {
    const key = table.Properties.Description;
    if (!initialData[key]) {
      initialData[key] = table.Properties.RowList?.length
        ? [table.Properties.RowList.reduce((acc, col) => {
            acc[col.FiledName] = "";
            return acc;
          }, {})]
        : [];
    }
  });

//   const [formData, setFormData] = useState(() => ({
//     ...initialData,
//     ...sectionValues
//   }));
const feldset=fieldName.replace(/_/g, " ").replace(/#/g, ".");
// const feldset=fieldName.replace(/_/g, " ");
 const seedFromRow = rowData?.[feldset] ? { ...rowData[feldset] } : {};
 dynamicTables.forEach(({ Properties }) => {
   const k = Properties.Description;
   if (seedFromRow[k] && typeof seedFromRow[k] === "object" && !Array.isArray(seedFromRow[k])) {
     seedFromRow[k] = Object.values(seedFromRow[k]);
   }
 });
 const [formData, setFormData] = useState(() => ({
   ...initialData,
   ...seedFromRow,
   ...sectionValues
 }));
//  console.log("formData.....",formData);
useEffect(() => {
  const incoming = rowData?.[feldset] || {};
  const updated = { ...initialData, ...incoming };
  dynamicTables.forEach(({ Properties }) => {
    const k = Properties.Description;
    if (updated[k] && !Array.isArray(updated[k])) {
      updated[k] = Object.values(updated[k]);
    }
  });
  setFormData(updated);
  // console.log("2formData.....",formData);
}, [rowData, fieldName]);

  // const [touched, setTouched] = useState({});
  // const [errors, setErrors] = useState({});

  useEffect(() => {
    setFieldValue(fieldName, formData);  // sync with parent Formik form state
  }, [formData, fieldName, setFieldValue]);

  // const handleChange = (key, value, validation) => {
  //   const newErrors = { ...errors };
  //   if (validation?.Regex && value && !new RegExp(validation.Regex).test(value)) {
  //     newErrors[key] = "Invalid format";
  //   } else {
  //     delete newErrors[key];
  //   }
  // setFormData(prev => ({...prev, [key]: value }));
  // // update just the single field in Formik, NOT the entire section
  // setFieldValue(`${fieldName}.${key}`, value);
  // };

  // const handleBlur = (key) => {
  //   setTouched(prev => ({ ...prev, [key]: true }));
  // };



  // options state: { [dropdownDescription]: [ {label,value}, … ] }
  const [dropdownOptions, setDropdownOptions] = useState({});
  const [allData, setAllData] = useState({}); // raw docs if you still need them
// console.log(dropdownOptions,"dropdownOptions")
  useEffect(() => {
    // -------- collect dropdowns with Internal Collection ------------
    const dropdownsWithCollection = dropdownFields
      .map((item) => {
        const list = item?.Properties?.["Internal Collection List"];
        if (!list?.CollectionName) return null;
        return {
          desc: item.Properties.Description,
          collectionName: list.CollectionName,
          labelKey: list.Value, // which field becomes label
        };
      })
      .filter(Boolean);

    if (dropdownsWithCollection.length === 0) return; 

    const abort = new AbortController();
    const apiBase = process.env.REACT_APP_WEB_API_URL;

    const api = async (url, method = "GET", body) => {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: abort.signal,
      });
      if (!res.ok) throw new Error(res.statusText);
      return res.json();
    };

    const toOptions = (arr, labelKey) =>
      arr.map((o) => ({ value: o._id, label: o[labelKey] }));

    (async () => {
      try {
        // run ALL dropdown fetches in parallel
        const promises = dropdownsWithCollection.map(
          async ({ desc, collectionName, labelKey }) => {
            /* ① basic lists */
            const filterUrl = `${apiBase}MPPCore/GetFilteredData?RoleId=${RoleId}&CompanyInformationId=${CompanyInformationId}`;
            const docsUrl = `${apiBase}MPPCore/GetDocument?CollectionName=${collectionName}&RoleId=${RoleId}&CompanyInformationId=${CompanyInformationId}`;

            const [filtered, documents] = await Promise.all([
              api(filterUrl, "POST", {
                CollectionName: collectionName,
                Columns: [labelKey, "_id"],
              }),
              api(docsUrl, "GET"),
            ]);

            // ② pick which set to use
            let finalDocs = filtered;
            if (isFilterData && filterOption.length && rowData) {
              const { Filters } = filterOption[0];
              const selectedVal = findAttributeByvalue(rowData, Filters); // helper you already have
              finalDocs = documents.filter((d) =>
                FindObjectByField(d, Filters, selectedVal)               // helper you already have
              );
            }

            return {
              desc,
              options: toOptions(finalDocs, labelKey),
              raw: finalDocs,
            };
          }
        );

        const results = await Promise.all(promises);

        // commit to state
        setDropdownOptions(
          results.reduce((acc, { desc, options }) => {
            acc[desc] = options;
            return acc;
          }, {})
        );
        setAllData(
          results.reduce((acc, { desc, raw }) => {
            acc[desc] = raw;
            return acc;
          }, {})
        );
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Dropdown fetch error:", err);
        }
      }
    })();

    return () => abort.abort();
  }, [

  ]);

 

// console.log("dropdownOptions",dropdownOptions)


  return (
    <Form>
       {labelTextFields.map(({ Properties }, idx) => {
  const description = Properties.Description;
  const cssStyles = Properties?.CSSStyles || {};
  const required = Properties.Validations?.Required;

  const {
    Class: columnClass = "",
    Offset: offsetClass = "",
    ["Font-size"]: fontSize,
    ["Font-weight"]: fontWeight,
    Color: color,
  } = cssStyles;

  const labelStyle = {
    ...(fontSize && { fontSize }),
    ...(fontWeight && { fontWeight }),
    ...(color && { color }),
  };

  const wrapperClass = `${columnClass} ${offsetClass}`.trim() || "col-md-3";

  return (
    <div key={idx} className={wrapperClass}>
      <div className="form-group">
        <label className={"required"} style={labelStyle}>
          {description}
          {/* {required && <span className="text-danger"> *</span>} */}
        </label>
      </div>
    </div>
  );
})}

   {textBoxFields.map(({ Properties }) => {
 
    const key   = Properties.Description.replace(/\./g, "#");
    const name  =`${fieldName}["${Properties.Description}"]`;           
    // Handle validations
    const isRequired = Properties.Validations?.Required === true;
    const maxLength = Properties.Validations?.Maxlength || 255;
    const isFieldReadOnly = isReadOnly || Properties.IsReadOnly;

    // CSS class for required asterisk
    const requiredClass = isRequired ? "required" : "";


    return (
      <React.Fragment key={name}>
        <h5>{Properties.label}</h5>
       <Field name={name}>
          {({ field, meta }) => (
            <Form.Group as={Row} controlId={key} >
              <Form.Label column sm="4" className={requiredClass}>
                {Properties.Description}
              </Form.Label>
              <Col sm="7">
                <Form.Control
                  {...field}                       // <-- value / onChange / onBlur
                  type="text"
                  placeholder={Properties.Description}
                  disabled={isFieldReadOnly}
                  maxLength={maxLength}
                  isInvalid={meta.touched && !!meta.error}
                  autoComplete="off"
                   onBlur={(e) => {
            field.onBlur(e);
            setFieldTouched(name, true); // 👈 update touched in parent Formik
          }}
                />
                <Form.Control.Feedback type="invalid" style={{ color: "#dc3545", marginTop: "0.25rem" }}>
                  {meta.error}
                </Form.Control.Feedback>
              </Col>
            </Form.Group>
          )}
        </Field> 
        

        <br />
      </React.Fragment>
    );
})}  

 {/* {textBoxFields.map(({ Properties }) => {
  const key = Properties.Description.replace(/\./g, "#"); // safer for controlId
  const name = `${fieldName}["${Properties.Description}"]`;

  const isRequired = Properties.Validations?.Required === true;
  const maxLength = Properties.Validations?.Maxlength || 255;
  const isFieldReadOnly = isReadOnly || Properties.IsReadOnly;

  const requiredClass = isRequired ? "required" : "";
  console.log("Rendering Field:");
  console.log("  name:", name);
  console.log("  controlId key:", key);
  console.log("  isRequired:", isRequired);
  console.log("  maxLength:", maxLength);

  return (
    <React.Fragment key={name}>
      <h5>{Properties.label}</h5>
      <Field name={name}>
        {({ field, meta }) => {
        

          return (
            <Form.Group as={Row} controlId={key}>
              <Form.Label column sm="4" className={requiredClass}>
                {Properties.Description}
              </Form.Label>
              <Col sm="7">
                <Form.Control
                  {...field}
                  type="text"
                  placeholder={Properties.Description}
                  disabled={isFieldReadOnly}
                  maxLength={maxLength}
                  isInvalid={meta.touched && !!meta.error}
                  autoComplete="off"
                  onBlur={(e) => {
                    field.onBlur(e);
                    setFieldTouched(name, true); // 👈 Ensure touch state is set
                  }}
                />
                <Form.Control.Feedback
                  type="invalid"
                  style={{ color: "#dc3545", marginTop: "0.25rem" }}
                >
                  {meta.error}
                </Form.Control.Feedback>
              </Col>
            </Form.Group>
          );
        }}
      </Field>
      <br />
    </React.Fragment>
  );
})} */}


 {/* {textBoxFields.map(({ Properties }) => {
  const key   = Properties.Description.replace(/\./g, "#");
    // const name  =`${fieldName}["${Properties.Description}"]`; 
const name = `${fieldName}.${safeKey(Properties.Description)}`;
console.log("EEEEEEEname",name ,key)
  return (
    <Field name={name}>
      {({ field, meta }) => (
        <Form.Group as={Row} controlId={key}>
          <Form.Label column sm="4" className={Properties.Validations?.Required ? 'required' : ''}>
            {Properties.Description}
          </Form.Label>

          <Col sm="7">
            <Form.Control
              {...field}
              type="text"
              placeholder={Properties.Description}
              disabled={isReadOnly || Properties.IsReadOnly}
              maxLength={Properties.Validations?.Maxlength || 255}
              isInvalid={meta.touched && meta.error}
              onBlur={(e) => {
                field.onBlur(e);
                setFieldTouched(name, true);      // mark touched
              }}
            />
            <Form.Control.Feedback type="invalid">
              {meta.error}
            </Form.Control.Feedback>
          </Col>
        </Form.Group>
      )}
    </Field>
  );
})}   */}



{dropdownFields.map(({ Properties }) => {
  const description = Properties.Description;
  const labelTextData = Properties.label;
  const key = description;
  const validation = Properties.Validations || {};
  const isRequired = validation.Required === true;
  const requiredCls = isRequired ? "required" : "";
  const isFieldReadOnly = isReadOnly || Properties.IsReadOnly;

  const options =
    dropdownOptions?.[description]?.length > 0
      ? dropdownOptions[description]
      : (Properties.Values || []).map(opt => ({ value: opt, label: opt }));
// console.log("options",options)
  return (
    <React.Fragment key={key}>
      <h5>{labelTextData}</h5>
      <Form.Group as={Row} controlId={key} >
        <Form.Label column sm="4" className={"required"}>
          {description}
        </Form.Label>

        <Col sm="7">
          <Field
            name={`${fieldName}.${key}`}  
            component={SelectField}
            options={options}
            isDisabled={isFieldReadOnly}
            placeholder={`Select ${description}`}
          />
        </Col>
      </Form.Group>
      <br />
    </React.Fragment>
  );
})}


{dynamicTables.map(({ Properties }) => {
  const key = Properties.Description;
  const columnList = Properties.ColumnList || [];
  const rowTemplate = Properties.RowList || [];
   const v               = Properties.Validation || {};
  const maxRows         = v.MaxRows ?? Infinity;
  const minRows         = v.MinRows ?? 0;
  const isRequired      = v.Required === true;
  const requiredCls     = isRequired ? "required" : "";

  const isTableReadOnly = isReadOnly || Properties.IsReadOnly;
  const labelTextData = Properties.label;

  return (
    <div key={key} style={{ marginBottom: "2rem" }}>
      <h6 className={"required"} style={{ fontWeight: 400 }}>{key}</h6>

      <FieldArray name={`${fieldName}.${key}`}>
        {(arrayHelpers) => {
          const rows = Array.isArray(arrayHelpers.form.values?.[fieldName]?.[key])
  ? arrayHelpers.form.values[fieldName][key]
  : [];

          return (
            <table className="table table-bordered">
              <thead>
                <tr>
                  <th>S.No</th>
                  {columnList.map((col, idx) => (
                    <th key={idx} className={"required"}>{col.Column}</th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 && (
                  <tr>
                    <td
                      colSpan={columnList.length + 2}
                      className="text-center"
                    >
                      No rows. Please add rows.
                    </td>
                  </tr>
                )}

                {rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    <td>{rowIndex + 1}</td>

                    {rowTemplate.map(
                      ({
                        ControlType,
                        FiledName,
                        Validation,
                        placeholder,
                      }) => (
                        <td key={FiledName}>
                          {ControlType === "TextBox" ? (
                            <Field
                              name={`${fieldName}.${key}[${rowIndex}].${FiledName}`}
                              placeholder={placeholder}
                              maxLength={Validation?.Maxlength || 255}
                              disabled={isTableReadOnly}
                              className="form-control"
                              autoComplete="off"
                            />
                          ) : ControlType === "Dropdown" ? (
                            <Field
                              as="select"
                              name={`${fieldName}.${key}[${rowIndex}].${FiledName}`}
                              disabled={isTableReadOnly}
                              className="form-control"
                            >
                              <option value="">-- Select --</option>
                              {(Validation?.Options || []).map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </Field>
                          ) :  ControlType === "Time Range" ? (
                          <Field
                           name={`${fieldName}.${key}[${rowIndex}].${FiledName}`}
                          component={FormikTimeRangeField}
                          disabled={isTableReadOnly}
                          scrollContainerRef={scrollContainerRef} 
                          />
                          
                          ):(
                            <span>Unsupported control</span>
                          )}

                          <ErrorMessage
                            name={`${fieldName}.${key}[${rowIndex}].${FiledName}`}
                            component="div"
                            className="text-danger"
                          />
                        </td>
                      )
                    )}

                    <td>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => {
                          if (rows.length > minRows) {
                            arrayHelpers.remove(rowIndex);
                          }
                        }}
                        disabled={(isTableReadOnly||rows.length <= minRows)}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}

                <tr>
                  <td colSpan={columnList.length + 2}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => {
                        const newRow = rowTemplate.reduce((acc, col) => {
                          acc[col.FiledName] = "";
                          return acc;
                        }, {});
                        arrayHelpers.push(newRow);
                      }}
                      disabled={isTableReadOnly || rows.length >= maxRows}
                    >
                      Add Row
                    </button>

                    {rows.length >= maxRows && (
                      <div className="text-danger mt-1">
                        Maximum rows allowed is {maxRows}
                      </div>
                    )}  

                    {rows.length < minRows && (
                      <div className="text-danger mt-1">
                        Minimum rows required is {minRows}
                      </div>
                    )}
                  </td>
                </tr>
              </tbody>
            </table>
          );
        }}
      </FieldArray>
    </div>
  );
})}
{timePicker.map(({ Properties }, idx) => {
  const subKey        = Properties.Description.replace(/\s+/g, " ");   // inner key
  const labelTextData = Properties.label;
  const validation = Properties.Validation || {};
  const isRequired = validation.Required === true;
  const requiredCls = isRequired ? "required" : "";
  const isFieldReadOnly = isReadOnly || Properties.IsReadOnly;

  return (
    <div key={idx}>
      <h5>{labelTextData}</h5>
      <Form.Group as={Row} controlId={subKey}>
        <Form.Label column sm="4" className={"required"}>
          {Properties.Description}
        </Form.Label>
        <Col sm="7">
          <Field
            /* 👇  outer section name (= prop fieldName) + inner key */
            name={`${fieldName}.${subKey}`}
            component={TimePickerComponent}
            disabled={isFieldReadOnly}
            // scrollContainerRef={scrollContainerRef} 
          />
        </Col>
      </Form.Group>
      <br />
    </div>
  );
})}


{subFormFields.map(({ Properties }, idx) => {
  const subKey = Properties.Description?.replace(/\s+/g, " ");
  const labelTextData = Properties.Description;
  const isFieldReadOnly = isReadOnly || Properties.IsReadOnly;
  const isRequired = Properties?.Validations?.Required === true;
  const requiredCls = isRequired ? "required" : "";

  const fieldPath = `${fieldName}.${subKey}`; // e.g. Part_1.Lot No
  const sectionValues = values?.[fieldName]?.[subKey] || {};

  return (
    <div key={idx}>
      {/* <h5 className={requiredCls}>{labelTextData}</h5> */}
      <TextWithImageUpload
        key={fieldPath}
        fieldName={fieldPath}                         // e.g. "Part_1.Lot No"
        SubFormGroup={Properties?.SubFields}
        TextImageGroup={Properties?.SubFields}
        values={values}
        parentField={fieldName}
        Label={labelTextData}
        setFieldTouched={setFieldTouched}
        setErrors={setErrors}
        description={Properties.Description}
        value={sectionValues}
        setFieldValue={setFieldValue}
        handleBlur={handleBlur}
        touched={touched}
        errors={errors}
        requiredsymbol={isRequired ? "required" : ""}
        isReadOnly={isFieldReadOnly}
        scrollContainerRef={scrollContainerRef}
        rowData={rowData}

        // If dropdown/image needs:
        collectionName={Properties["Internal Collection List"]?.CollectionName}
        InternalCollectionList={Properties["Internal Collection List"]}
        filterOption={Properties["Filter Collection List"]}
        isFilterData={Properties["Filter Collection"]}
        isPopulateFileds={Properties["IsPopulateFileds"]}
        token={token}
        RoleId={RoleId}
        CompanyInformationId={CompanyInformationId}
      />
    </div>
  );
})}


    </Form>
  );
};

export default DynamicRows;

