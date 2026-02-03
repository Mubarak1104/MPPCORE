import React from "react";
import  { useState, useEffect  } from "react";
import { useSelector, useDispatch } from "react-redux";
import Select from "react-select";
import RemoveCircleOutlineIcon from "@mui/icons-material/RemoveCircleOutline";
import { format as formatDate } from 'date-fns';
import * as Yup from "yup";
import { Formik, Form, Field, FieldArray, ErrorMessage,useFormikContext  } from "formik";
import { TimePicker, TimeRangePicker } from "rsuite";
import FormikTimeRangeField from "./FormikTimeRangeField";
import SelectField from "./SelectField";




const DynamicRowDesignTable = ({fieldName, description,properties, columnList,dynamicRowList,setFieldValue,rowCount,touched,errors,setErrors,
  touched: parentTouched,
  errors: parentErrors,
  setFieldTouched,rowData,
  validationSchema,
  initialValues,
  setDynamictablevalidationSchema,isReadOnly,hasImageSection,imageSection  ,
  isFilterData,
  filterOption = [],
  token,
  RoleId,
  CompanyInformationId,
}) => {

  const [dropdownOptions, setDropdownOptions] = useState({});
  const [allData, setAllData] = useState({});
  const dropdownFields = dynamicRowList.filter(item => item.ControlType === "Dropdown");
  useEffect(() => {
    // -------- collect dropdowns with Internal Collection ------------

    const dropdownsWithCollection = dropdownFields
      .map((item) => {
        const list = item?.["Internal Collection List"];
        if (!list?.CollectionName) return null;
        return {
          desc: item.FiledName,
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

    // const toOptions = (arr, labelKey) =>
    //   arr.map((o) => ({ value: o._id, label: o[labelKey] }));
    const toOptions = (arr, labelKey) =>
  arr.map((o) => ({
    value: o,                  // keep the entire object
    label: o[labelKey],        // display name
  }));


    (async () => {
      try {
        // run ALL dropdown fetches in parallel
        const promises = dropdownsWithCollection.map(
          async ({ desc, collectionName, labelKey }) => {
            /* ① basic lists */
            console.log("labelKey",labelKey)
            const filterUrl = `${apiBase}MPPCore/GetFilteredData?RoleId=${RoleId}&CompanyInformationId=${CompanyInformationId}`;
            const docsUrl = `${apiBase}MPPCore/GetDocument?CollectionName=${collectionName}&RoleId=${RoleId}&CompanyInformationId=${CompanyInformationId}`;

            const [filtered, documents] = await Promise.all([
              api(filterUrl, "POST", {
                CollectionName: collectionName,
                 Columns: [labelKey, "_id", "ProductId", "Product Code", "IsActive"],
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
  
const renderImage = () => {
    if (!hasImageSection || !imageSection) return null;

    const { ImageInBase64, ImageInURL, Width, Height, ToolTipText } = imageSection;
    //  const imageSrc = `data:image/png;base64,${suggestionHtml}` || ImageInURL ;
// console.log("imageSrc",rowData?.[fieldName.replace(/_/g, " ")]?.suggestionHtml)
    return (
      <img
        src={rowData?.[fieldName.replace(/_/g, " ")]?.suggestionHtml}
        alt={ToolTipText || "Image"}
        style={{ width: Width || "auto", height: Height || "auto", marginTop: "0.5rem" }}
        title={ToolTipText}
      />
    );
  };


  const dispatch = useDispatch();
// const raw = rowData?.[fieldName.replace(/_/g, " ")]?.value|| [];
// console.log("raw",raw)
const findMatchingKey = (data, targetField) => {
  const normalize = (str) =>
    str.replace(/_/g, ' ')
       .replace(/-/g, '')
       .replace(/\s+/g, ' ')
       .toLowerCase()
       .trim();

  const target = normalize(targetField);

  return Object.keys(data || {}).find((key) => normalize(key) === target);
};

const matchedKey = findMatchingKey(rowData, fieldName);
// const raw = rowData?.[matchedKey] 
//   ? rowData[matchedKey].value ?? Object.values(rowData[matchedKey]) 
//   : [];
let raw = rowData?.[matchedKey];

// Normalize raw into array
raw = Array.isArray(raw) ? raw : raw ? [raw] : [];

//   console.log("DynamicTable1 FieldName:", fieldName);
// console.log("DynamicTable1 Matched key in rowData:", matchedKey);
// console.log("DynamicTable1 Raw data:", raw);

// If it’s already an array, keep it.

// If it’s an object (numeric keys), turn it into an array of its values.

// const rows = Array.isArray(raw) ? raw : Object.values(raw);
// Convert into array of objects for Formik
const rows = raw.map((item) => {
  if (typeof item === "object" && item !== null) {
    return item; // already shaped correctly
  }

  // If primitive, map it to first column
  const firstCol = columnList[0]?.FiledName || "value";
  return { [firstCol]: item };
});

const computedInitialValues = { rows };
const parentErrorsForThisSection = parentErrors?.[fieldName] || [];
  const parentTouchedForThisSection = parentTouched?.[fieldName] || [];
  
const toDate = (v) => {
  if (!v) return null;
  const [h, m] = v.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  return d;
};
 const v               = properties.Validation || {};
  const maxRows         = v.MaxRows ?? Infinity;
  const minRows         = v.MinRows ?? 0;
  const isRequired      = v.Required === true;
  const requiredCls     = isRequired ? "required" : "";
  const format = 'HH:mm';
return (
    <div>
      <h5 className={"required"}>{description}</h5>
    <Formik
      initialValues={computedInitialValues.rows.length>0  ? computedInitialValues: (initialValues.rows? initialValues :[]) }
      validationSchema={validationSchema}
      enableReinitialize={true}
      initialErrors={{ rows: parentErrorsForThisSection || [] }}
  initialTouched={{ rows: parentTouchedForThisSection || [] }}
    >

{({ values,touched, errors }) => {
        // Set default values using useEffect
        useEffect(() => {
          // console.log("data....y",computedInitialValues.rows.length , initialValues.rows.length);
          // console.log("data....y",initialValues.rows);
          //  console.log("computedInitialValues",JSON.stringify(values));
          
          if (values.rows.length > 0) {
            // console.log("data....yyyyyyyy",values.rows);
           // if(computedInitialValues.rows.length>0 || initialValues.rows.length>0){
            setFieldValue(fieldName,values.rows);
           // }
          }
        }, [values.rows, setFieldValue]);
    
    // Logs values on every render
//  console.log("table table-bordered",values?.rows)

    return (
     
    
        <Form>
          
          <table className="table table-bordered" disabled>
            <thead>
              <tr>
                <th>S.No</th>
                {columnList.map((col, idx) => (
                  <th key={idx} className={"required"}>{col.Column} </th>
                ))}
                <th>Actions</th>
              </tr>


            </thead>
            <FieldArray name="rows">
              {({ push, remove }) => (
                <tbody>
                  {values?.rows?.map((_, rowIndex) => (
                    <tr key={rowIndex}>
                      <td>{rowIndex + 1}</td>
                      {dynamicRowList.map((col, colIndex) => (
                        <td key={colIndex}>
                         {col.ControlType === "TextBox" ? (
                           <>
                          
                          <Field
                              name={`rows[${rowIndex}].${col.FiledName}`}
                            className="form-control"
                            placeholder={col.placeholder}
                             autoComplete="off"
                             //readOnly={true}
                             disabled={isReadOnly}//=="true" ? true :false}
                           // value={item.UserName}
                          /> 
                          <ErrorMessage
                            name={`rows[${rowIndex}].${col.FiledName}`}
                            component="div"
                            className="text-danger"
                          />
</>
                            ) :col.ControlType === "DropdownToTextBox" ? (
                           <>
                          
                       <Field name={`rows[${rowIndex}].${col.FiledName}`}>
  {({ field, form }) => {
    const fieldObj = form.values.rows[rowIndex][col.FiledName];
    let displayValue = "";

    if (typeof fieldObj === "object" && fieldObj !== null) {
      // Use col.Type if it matches a key in the object
      if (fieldObj.hasOwnProperty(col.FiledType)) {
        displayValue = fieldObj[col.FiledType];
      } else {
        // Fallback: pick the first string property (ignores Id)
        const firstReadableKey = Object.keys(fieldObj).find(
          k => k.toLowerCase() !== "id" && typeof fieldObj[k] === "string"
        );
        displayValue = firstReadableKey ? fieldObj[firstReadableKey] : "";
      }
    } else {
      displayValue = fieldObj || "";
    }

    return (
      <input
        {...field}
        value={displayValue}
        readOnly
        className="form-control"
        disabled={isReadOnly}
      />
    );
  }}
</Field>

                          
</>
                            ): col.ControlType === "Dropdown" ? (
                              <>
                                {/* <Select
                                  // options={dropdownOptions}
                                  // value={item.${col.FiledName}}
                                  // onChange={(option) =>
                                  //   setFieldValue(
                                  //     DynamicRows[${idx}].${col.Field},
                                  //     option
                                  //   )
                                  // }
                                  // placeholder={Select ${col.Column}}
                                name={`rows[${rowIndex}].${col.FiledName}`}
                                className="form-control"
                                placeholder={col.FiledName}
                                autoComplete="off"
                                value={`values.rows[rowIndex]?.[col.FiledName]` || ""}
                                isDisabled={isReadOnly}
                                onChange={(e) =>
                                  setFieldValue(`rows[${rowIndex}].${col.FiledName}`, e.target.value)
                                }
                                />
                                <ErrorMessage
                                  name={`DynamicRows[${idx}].${col.Field}`}
                                  component="div"
                                  className="validationerror"
                                /> */}
                                <Field
                                  name={`rows[${rowIndex}].${col.FiledName}`}
                                  component={SelectField}
                                  touched = {`rows[${rowIndex}].${col.FiledName}`}
                                  options={dropdownOptions?.[col.FiledName] || []}
                                  isDisabled={isReadOnly}
                                  placeholder={`Select ${col.FiledName}`}
                                  license={true}
                                />
                              </>
                            ) : col.ControlType === "Time Range" ?
                              <>
                       

               <Field
                  name={`rows[${rowIndex}].${col.FiledName}`}
                  component={FormikTimeRangeField}
                  disabled={isReadOnly}
                />
                 <ErrorMessage
                            name={`rows[${rowIndex}].${col.FiledName}`}
                            component="div"
                            className="text-danger"
                          />
                         </> 
                         
                         : null}
                        </td>
                      ))}
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() =>( remove(rowIndex),
                            //dispatch(removeRow(index))
                           
                            setFieldValue(fieldName, (values)))
                          }
                          disabled={(isReadOnly || (typeof rowCount?.MinRows === 'number' && values.rows.length <= rowCount.MinRows))}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td colSpan={dynamicRowList.length + 2}>
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        disabled={isReadOnly||(typeof rowCount?.MaxRows === 'number' && values.rows.length >= rowCount.MaxRows)}
                        onClick={//handleAddRow//
                          () =>(push(
                            dynamicRowList.reduce((acc, row) => {
                              acc[row.FiledName] = "";
                              return acc;
                            }, {})
                          ))
                          //setFieldValue(fieldName, dynamicRowList))

                        }
                      >
                        Add Row
                      </button>
                      
                {typeof rowCount?.MaxRows === 'number' && values.rows.length >= rowCount.MaxRows && (
                <div style={{ color: "red", marginTop: "0.25rem" }}>
                   Maximum rows allowed is {rowCount.MaxRows}
                   </div>
                        )} 

                    </td>
                  </tr>
                 <tr>
              <td colSpan="100%">
                {renderImage()}
              </td>
            </tr>
                </tbody>
              )}
            </FieldArray>
          </table>
        </Form>
      
    );
  }}
    </Formik>   
     
   </div>
  );
};

export default DynamicRowDesignTable; 
