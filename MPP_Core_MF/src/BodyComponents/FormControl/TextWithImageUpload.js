import React, { useRef, useState, useEffect } from "react";
import { Form, Row, Col } from "react-bootstrap";

import { Field, ErrorMessage, useFormikContext, FieldArray } from "formik";
import SelectField from "./SelectField";
import ImageSection from "./ImageSection";
import FormikTimeRangeField from "./FormikTimeRangeField";
import TimePickerComponent from "./TimePickerComponent";
import FileUpload from "./FileUpload";
import "../../App.css";

const TextWithImageUpload = ({
  TextImageGroup = [],
  Label,
  fieldName,
  parentField,
  requiredsymbol,
  isReadOnly = false,
  rowData,
  // dropdownOptions = {},
  scrollContainerRef = null,

  token,
  RoleId,
  CompanyInformationId,
  isFilterData,
  filterOption = [],
}) => {
  const fileInputRef = useRef(null);
  const {
    values,
    errors,
    touched,
    setFieldValue,
    setFieldTouched,
    setFieldError,
  } = useFormikContext();

  //console.log("textwithImageUploadchecking",errors,JSON.stringify(errors))

  const descriptionBinding = fieldName;
  const des = fieldName.replace(/_/g, " ");
  //console.log("descriptionBinding",descriptionBinding);
  const sectionValues = parentField
    ? values?.[parentField]?.[Label]
    : values?.[descriptionBinding] || {};
  // const sectionValues = values?.[descriptionBinding] || {}
  const raw = sectionValues?.value || [];

  useEffect(() => {
    if (sectionValues && typeof sectionValues === "object") {
      Object.entries(sectionValues).forEach(([key, val]) => {
        const safeKey = key.replace(/"/g, '\\"');
        const computedPath = `${descriptionBinding}["${safeKey}"]`;
        //console.log("computedPath",computedPath)
        setFieldValue(computedPath, val);
      });
    }
  }, []);

  const getValueFromPath = (obj, path) => {
    //console.log("getValueFromPath", obj)
    try {
      return path
        .replace(/\["(.+?)"\]/g, '.$1') // turn ["value"] into .value
        .split('.')
        .reduce((acc, part) => acc && acc[part], obj);
    } catch {
      return undefined;
    }
  };

  // Dropdown Things
  const [dropdownOptions, setDropdownOptions] = useState({});
  const [allData, setAllData] = useState({}); // raw docs if you still need them

  const dropdownFields = TextImageGroup.filter(
    (item) => item.FormControlName === "Dropdown"
  );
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
       // console.log("dropdown2", results);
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

  useEffect(() => {
    if (sectionValues && typeof sectionValues === "object") {
      Object.entries(sectionValues).forEach(([key, val]) => {
        const safeKey = key.replace(/"/g, '\\"');
        const computedPath = `${descriptionBinding}["${safeKey}"]`;
        setFieldValue(computedPath, val);
      });
    }
  }, []);

  return (
    <React.Fragment>
      <Form.Group as={Row}>
        <Form.Label column sm="4" className={requiredsymbol}>
          {Label}
        </Form.Label>

        <Col sm="7">
          {TextImageGroup.map(({ Properties, FormControlName }) => {
            const description = Properties.Description;
            const cleanKey = description.replace(/"/g, '\\"');
            var fieldPath = `${descriptionBinding}["${cleanKey}"]`;
            const isFieldReadOnly = isReadOnly || Properties.IsReadOnly;
            const validation = Properties.Validations || {};
            const isRequired = validation.Required === true;
            const maxLength = validation.Maxlength || 255;
            const IsDescriptionVisible = Properties.IsDescriptionVisible;
            const populateValue = Properties.Values;

            // TEXTBOX
//             if (FormControlName === "TextBox") {
//               // console.log("Textbox",values, values.fieldPath, fieldPath)
//                const sanitizeKey = (key) =>
//                 key.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
//               const cleanKey = sanitizeKey(description);
//               const sectionPath = parentField ? `${parentField}["${Label}"]` : fieldName;
//               // var fieldPath = `${sectionPath}["${cleanKey}"]`;
//               fieldPath = 'Lot_no.value'
//               const fieldPathDrop = sectionPath;
//               console.log("eeeeeeeeeeeeeeeeee", fieldPath)
//               // return (
//               //   <Field key={fieldPath} name={fieldPath}>
//               //     {({ field, meta }) => (
//               //       <Form.Group as={Row} controlId={fieldPath}>
//               //         <Form.Label
//               //           column
//               //           sm="4"
//               //           className={isRequired ? "required" : ""}
//               //           style={{
//               //             display: IsDescriptionVisible ? "block" : "none",
//               //           }}
//               //         >
//               //           {meta.error}
//               //           {IsDescriptionVisible ? description : ""}
//               //         </Form.Label>
//               //         <Col sm="7">
//               //           <Form.Control
//               //             {...field}
//               //             type="text"
//               //             placeholder={description}
//               //             disabled={isFieldReadOnly}
//               //             maxLength={maxLength}
//               //             isInvalid={meta.touched && meta.error}
//               //             onBlur={(e) => {
//               //               field.onBlur(e);
//               //               setFieldTouched(fieldPath, true);
//               //             }}
//               //           />
//               //           <Form.Control.Feedback type="invalid">
//               //             {meta.error}
//               //           </Form.Control.Feedback>
//               //         </Col>
//               //       </Form.Group>
//               //     )}
//               //   </Field>
//               // );
//               return (
//   <Field key={fieldPath} name={fieldPath}>
//     {({ field, meta }) => {
//       console.log("TextboxField Error:", fieldPath, meta.error); // ✅ LOG ERROR

//       return (
//         <Form.Group as={Row} controlId={fieldPath}>
//           <Form.Label
//             column
//             sm="4"
//             className={isRequired ? "required" : ""}
//             style={{
//               display: IsDescriptionVisible ? "block" : "none",
//             }}
//           >
//             {IsDescriptionVisible ? description : ""}
//           </Form.Label>
//           <Col sm="7">
//             <Form.Control
//               {...field}
//               type="text"
//               placeholder={description}
//               disabled={isFieldReadOnly}
//               maxLength={maxLength}
//               isInvalid={meta.touched && meta.error}
//               errors = {errors}
//               onBlur={(e) => {
//                 field.onBlur(e);
//                 setFieldTouched(fieldPath, true);
//               }}
//             />
//             <Form.Control.Feedback type="invalid">
//               {meta.error}
//             </Form.Control.Feedback>
//           </Col>
//         </Form.Group>
//       );
//     }}
//   </Field>
// );

//             }

// TEXTBOX
if (FormControlName === "FileUpload") {
                      const fieldName1 = Properties?.Description?.replace(/\s+/g,"_");
                      const fieldName = Properties?.Description?.replace(/\s+/g, "_"); // ensures "Upload PDF Document" becomes "Upload_PDF_Document"
                      return (
                        <FileUpload
                          key={fieldName}
                          fieldName={fieldName}
                          description={Properties.Description}
                          value={values[fieldName]}
                          // setFieldValue={setFieldValue}
                          // setFieldError={setFieldError}
                          handleChange={handleChange}
                          handleBlur={handleBlur}
                          touched={touched}
                          errors={errors}
                          requiredsymbol={
                            (Properties?.Validations &&
                              Properties?.Validations["Required"]) == true
                              ? "required"
                              : ""
                          }
                          isReadOnly={Properties.IsReadOnly}
                        />
                      );
                    }
if (FormControlName === "TextBox") {
  const sanitizeKey = (key) =>
  key.replace(/\\/g, "\\\\").replace(/"/g, '\\"');

// Instead of dot notation: `Lot_no.LOD_after_ANFD_drying_...`
// Use bracket notation:
const cleanKey = sanitizeKey(description);
const sectionPath = parentField ? `${parentField}["${Label}"]` : `["${fieldName}"]`;
const fieldPath = `${sectionPath}["${cleanKey}"]`; // ✅ use safe bracket path

  // const sanitizeKey = (key) =>
  //   key.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  // console.log("sanitizeKeydescription",fieldName)
  // const cleanKey = sanitizeKey(description);
  // const sectionPath = parentField ? `${parentField}.${Label}` : fieldName;
  // const fieldPath = `${sectionPath}.${cleanKey}`; // ✅ use dot notation
 // console.log("Resolved FieldPath:", fieldPath, errors["Lot_no.Lotnovalue"]);

  return (
    <Field key={fieldPath} name={fieldPath}>
      {({ field, meta }) => {
      
        return (
          <Form.Group as={Row} controlId={fieldPath}>
            <Form.Label
              column
              sm="4"
              className={isRequired ? "required" : ""}
              style={{
                display: IsDescriptionVisible ? "block" : "none",
              }}
            >
              {IsDescriptionVisible ? description : ""}
            </Form.Label>
            <Col sm="7">
              <Form.Control
                {...field}
                type="text"
                placeholder={description}
                disabled={isFieldReadOnly}
                maxLength={maxLength}
                isInvalid={meta.touched && meta.error}
                autoComplete="off"
                onBlur={(e) => {
                  field.onBlur(e);
                  setFieldTouched(fieldPath, true);
                }}
              />
              <Form.Control.Feedback type="invalid">
                {meta.error}
              </Form.Control.Feedback>
            </Col>
          </Form.Group>
        );
      }}
    </Field>
  );
}


            // DROPDOWN
            if (FormControlName === "Dropdown") {
              const options =
                dropdownOptions?.[description] ||
                (Properties?.Values || []).map((opt) => ({
                  value: opt,
                  label: opt,
                }));

              // const key = descriptionBinding.replace(/_/g, ' ');
              // const f = `${parentField}["${key}"].label`;
              const f = descriptionBinding
             // console.log("DropdownThings",values, f, dropdownOptions);

              return (
                <Form.Group as={Row} controlId={f} key={f}>
                  <Form.Label
                    column
                    sm="4"
                    className={isRequired ? "required" : ""}
                    style={{
                      display: IsDescriptionVisible ? "block" : "none",
                    }}
                  >
                    {IsDescriptionVisible ? description : ""}
                  </Form.Label>
                  <Col sm="7">
                    <Field
                      name={f}
                      component={SelectField}
                      options={options}
                      isDisabled={isFieldReadOnly}
                      placeholder={`Select ${description}`}
                      saveAs="label"
                    />
                  </Col>
                </Form.Group>
              );

            }
            // IMAGE UPLOAD
            if (FormControlName === "Image Section") {
              // console.log("sectionValues",fieldPath + sectionValues)
              return (
                <ImageSection
                  key={fieldPath}
                  fieldName={fieldPath}
                  description={IsDescriptionVisible ? description : ""}
                  value={sectionValues?.imageSuggestion}
                  touched={touched?.[descriptionBinding]?.[description]}
                  errors={errors?.[descriptionBinding]?.[description]}
                  setFieldValue={setFieldValue}
                  isReadOnly={isFieldReadOnly}
                  requiredsymbol={isRequired ? "required" : ""}
                />
              );
            }

            // TIME PICKER
            if (FormControlName === "TimePicker") {
              const f = fieldPath.replace(/\[.*$/, '');

              //console.log(values, f);
              return (
                <Form.Group as={Row} controlId={f} key={f}>
                  <Form.Label
                    column
                    sm="4"
                    className={isRequired ? "required" : ""}
                    style={{
                      display: IsDescriptionVisible ? "block" : "none",
                    }}
                  >
                    {IsDescriptionVisible ? description : ""}
                  </Form.Label>
                  <Col>
                    <Field
                      name={f}
                      component={TimePickerComponent}
                      disabled={isFieldReadOnly}
                      // mine={true}
                    />
                  </Col>
                </Form.Group>
              );
            }

            // DYNAMIC TABLE
            if (FormControlName === "Dynamic Table") {
              const columnList = Properties.ColumnList || [];
              const rowTemplate = Properties.RowList || [];
              const maxRows = validation.MaxRows ?? Infinity;
              const minRows = validation.MinRows ?? 0;

              const sectionPath = parentField ? `${parentField}["${Label}"]` : fieldName;
              const fieldPath = `${sectionPath}["${cleanKey}"]`;



              return (
                <div key={fieldPath} style={{ marginBottom: "2rem" }}>
                  <h6
                    className={isRequired ? "required" : ""}
                    style={{ fontWeight: 400 }}
                  >
                    {IsDescriptionVisible ? description : ""}
                  </h6>

                  <FieldArray name={fieldPath}>
                    {(arrayHelpers) => {
                      // const section =
                      //   arrayHelpers.form.values?.[parentField] ?? {};
                      //   const rows = Array.isArray(section[des]?.[description])
                      //     ? section[des][description]
                      //     : [];
                      // const getValueFromPath = (obj, path) => {
                      //   try {
                      //     return path
                      //       .replace(/\["(.+?)"\]/g, '.$1') // turn ["value"] into .value
                      //       .split('.')
                      //       .reduce((acc, part) => acc && acc[part], obj);
                      //   } catch {
                      //     return undefined;
                      //   }
                      // };

                      // const rows = getValueFromPath(arrayHelpers.form.values, fieldPath) || [];

                      const rawValue = getValueFromPath(arrayHelpers.form.values, fieldPath);
                      const r = rawValue
                        ? Array.isArray(rawValue)
                          ? rawValue
                          : typeof rawValue === "object"
                            ? Object.entries(rawValue).map(([key, value]) => ({ key, value }))
                            : []
                        : [];
                      //console.log("finalLays",r);
                      const rows = Array.isArray(r) ? r : [];


                      //console.log("arrayHelpers", arrayHelpers)
                      return (
                        <table className="table table-bordered">
                          <thead>
                            <tr>
                              <th>S.No</th>
                              {columnList.map((col, idx) => (
                                <th key={idx}>{col.Column}</th>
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

                            {rows.map((_, rowIndex) => (
                              <tr key={rowIndex}>
                                <td>{rowIndex + 1}</td>
                                {rowTemplate.map(
                                  ({
                                    ControlType,
                                    FiledName,
                                    Validation,
                                    placeholder,
                                  }) => {
                                    const cellPath = `${fieldPath}[${rowIndex}].${FiledName}`;
                                    return (
                                      <td key={FiledName}>
                                        {ControlType === "TextBox" && (
                                          <Field
                                            name={cellPath}
                                            placeholder={placeholder}
                                            maxLength={
                                              Validation?.Maxlength || 255
                                            }
                                            autoComplete="off"
                                            disabled={isFieldReadOnly}
                                            className="form-control"
                                          />
                                        )}
                                        {ControlType === "Dropdown" && (
                                          <Field
                                            as="select"
                                            name={cellPath}
                                            disabled={isFieldReadOnly}
                                            className="form-control"
                                          >
                                            <option value="">-- Select --</option>
                                            {(Validation?.Options || []).map(
                                              (opt) => (
                                                <option key={opt} value={opt}>
                                                  {opt}
                                                </option>
                                              )
                                            )}
                                          </Field>
                                        )}
                                        {ControlType === "Time Range" && (
                                          <Field
                                            name={cellPath}
                                            component={FormikTimeRangeField}
                                            disabled={isFieldReadOnly}
                                            scrollContainerRef={
                                              scrollContainerRef
                                            }
                                          />
                                        )}
                                        <ErrorMessage
                                          name={cellPath}
                                          component="div"
                                          className="text-danger"
                                        />
                                      </td>
                                    );
                                  }
                                )}
                                <td>
                                  <button
                                    type="button"
                                    className="btn btn-danger btn-sm"
                                    onClick={() => arrayHelpers.remove(rowIndex)}
                                    disabled={
                                      isFieldReadOnly ||
                                      rows.length <= minRows
                                    }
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
                                    const newRow = rowTemplate.reduce(
                                      (acc, col) => {
                                        acc[col.FiledName] = "";
                                        return acc;
                                      },
                                      {}
                                    );
                                    arrayHelpers.push(newRow);
                                  }}
                                  disabled={
                                    isFieldReadOnly || rows.length >= maxRows
                                  }
                                >
                                  Add Row
                                </button>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      );
                    }}
                  </FieldArray>
                </div>
              );
            }

            return null;
          })}
        </Col>
      </Form.Group>
      <br />
    </React.Fragment>
  );
};

export default TextWithImageUpload;
