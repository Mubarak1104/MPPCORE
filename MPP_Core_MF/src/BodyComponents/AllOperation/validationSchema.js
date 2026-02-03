import * as Yup from 'yup';
import { generateValidationSchemaForFormSection } from '../../HelperFuctions/generateValidationSchemaForFormSection';
 
 
 const createValidationSchema = (AddBtnObjValue, values) => {
  // console.log("AddBtnObjValue1111",JSON.stringify(AddBtnObjValue))
  /* ---- guard ---- */
  if (!AddBtnObjValue?.FormControls?.length) {
    return Yup.object().shape({});
  }
 
 // Dynamically check if all controls are only buttons named Accept, Reject, or Cancel

  /* utility: dot/space → safe key */
  const safeKey = (str = '') =>
    str.replace(/\./g, '#').replace(/\s+/g, '_');
 
  /* final Yup shape we’ll build up field-by-field */
  const shape = {};
 
  /* iterate every control from the backend */
  AddBtnObjValue.FormControls.forEach((control) => {
    const { FormControlName, Properties, CollectionName } = control;
    const { Description = '',IsReadOnly, Validations = {}, Data, IsChildControl,IsChildControlTMS,ParentControlName } = Properties;
    const fieldName = safeKey(Description);
 
    /* ───────────────────────── TEXTBOX ───────────────────────── */
 
    if (FormControlName === 'TextBox') {
      let rule = Yup.string();
 
      if (!IsReadOnly) {
 
        if (!Validations?.Required) {
          return null;
        }
 
        if (Validations?.Required) {
          rule = rule.required(`${Description} is required`);
        } else if (Validations?.Minlength != null) {
          rule = rule.min(
            Validations.Minlength,
            `${Description} must be at least ${Validations.Minlength} characters`
          );
        } else if (Validations?.Maxlength != null) {
          rule = rule.max(
            Validations.Maxlength,
            `${Description} cannot exceed ${Validations.Maxlength} characters`
          );
        }
 
        if (Validations?.Regex) {
          try {
            const pattern = new RegExp(Validations.Regex.replace(/^\/|\/$/g, ''));
 
            // Apply regex only if value is non-empty
            rule = rule.test(
              'regex-on-input',
              `${Description} has an invalid format`,
              (value) => {
                if (!value || value.trim() === '') return true; // Don't trigger regex if empty
                return pattern.test(value); // Trigger only if value exists
              }
            );
          } catch (e) {
            console.warn(`Invalid regex for ${Description}: ${Validations.Regex}`);
          }
        }
 
      }
 
      shape[fieldName] = rule;
    }

        /* ───────────────────────── TEXTAREA ───────────────────────── */
    if (FormControlName === 'TextArea') {
      let rule = Yup.string();

      if (!IsReadOnly) {
        if (!Validations?.Required) {
          return null;
        }

        if (Validations?.Required) {
          rule = rule.required(`${Description} is required`);
        } else if (Validations?.Minlength != null) {
          rule = rule.min(
            Validations.Minlength,
            `${Description} must be at least ${Validations.Minlength} characters`
          );
        } else if (Validations?.Maxlength != null) {
          rule = rule.max(
            Validations.Maxlength,
            `${Description} cannot exceed ${Validations.Maxlength} characters`
          );
        }

        if (Validations?.Regex) {
          try {
            const pattern = new RegExp(Validations.Regex.replace(/^\/|\/$/g, ''));

            rule = rule.test(
              'regex-on-input',
              `${Description} has an invalid format`,
              (value) => {
                if (!value || value.trim() === '') return true;
                return pattern.test(value);
              }
            );
          } catch (e) {
            console.warn(`Invalid regex for ${Description}: ${Validations.Regex}`);
          }
        }
      }

      shape[fieldName] = rule;
    }
 
    /* ───────────────────────── DROPDOWN ───────────────────────── */
    if (FormControlName === 'Dropdown') {
      let rule = Yup.mixed();
      if(IsChildControlTMS){
        const field = Description.replace(/\s+/g, "_");
        const modules = values?.[ParentControlName]?.ChildPresent;
        const childValue = values?.[field];
        console.log(field,"TMSAddingFunction",modules,ParentControlName, values)
        if (modules && childValue == "") {
          if (Validations.Required) {
          rule = rule.test(
            'required-dropdown',
            `${Description} is required`,
            (v) => v !== '' && v !== null && v !== undefined
          );
        }
      }
    }
      else if (IsChildControl) {
        const modules = values?.Product_Modules;
        const ArrayLength = Array.isArray(modules) && modules.length > 0
        const ChildValue = values?.Versions;
        if (ArrayLength && ChildValue == undefined) {
          if (Validations.Required) {
          rule = rule.test(
            'required-dropdown',
            `${Description} is required`,
            (v) => v !== '' && v !== null && v !== undefined
          );
        }
      }
    }else{
        if (Validations.Required) {
        rule = rule.test(
          'required-dropdown',
          `${Description} is required`,
          (v) => v !== '' && v !== null && v !== undefined
        );
        }
      }
 
      // (Optional) ensure the supplied value is one of the allowed keys:
      // const allowedKeys = (Data?.[0]?.items ?? []).map((it) => it.Key);
      // rule = rule.oneOf(allowedKeys, 'Invalid selection');
 
      shape[fieldName] = rule;
    }
 
    /* ─────────────── MULTI-SELECT DROPDOWN ─────────────── */
    if (FormControlName === 'Multi Select Dropdown') {
      if (IsChildControl) {
        const parentModules = values?.Products?.Product_Modules;
        const shouldValidate = Array.isArray(parentModules) && parentModules.length > 0;
        if (shouldValidate) {
          shape[fieldName] = Yup.array()
            .of(
              Yup.object().shape({
                label: Yup.string().required(),
                value: Yup.string().required(),
              })
            )
            .min(1, `${Description} is required`);
        }
      } else {
        shape[fieldName] = Yup.array()
          .of(
            Yup.object().shape({
              label: Yup.string().required(),
              value: Yup.string().required(),
            })
          )
          .min(1, `${Description} is required`);
      }
    }
 
    /* ─────────────────────── DATE / TIME ─────────────────────── */
//     if (FormControlName === 'Date/time') {
//       let rule = Yup.date();
// if(Validations){
//       if (Validations.Required) {
//         rule = rule.required(`${Description} is required`);
//       }
 
//       if (Description === 'End Datetime') {
//         rule = rule.test(
//           'is-after-start',
//           'End Datetime must be later than Start Datetime',
//           function (value) {
//             const { StartDatetime } = this.parent;
//             if (!StartDatetime || !value) return true;
//             return new Date(value) > new Date(StartDatetime);
//           }
//         );
//       }
//     }
//       shape[fieldName] = rule;
//     }
if (FormControlName === 'Date/time') {
  let rule = Yup.date()
    .transform((value, originalValue) => {
      // If value is empty string or "-", treat it as null
      return originalValue === "" || originalValue === "-" ? null : value;
    })
    .nullable(); // Allow null when not required

  if (Validations) {
    if (Validations.Required) {
      rule = rule.required(`${Description} is required`);
    }

    if (Description === 'End Datetime') {
      rule = rule.test(
        'is-after-start',
        'End Datetime must be later than Start Datetime',
        function (value) {
          const { StartDatetime } = this.parent;
          if (!StartDatetime || !value) return true;
          return new Date(value) > new Date(StartDatetime);
        }
      );
    }
  }

  shape[fieldName] = rule;
}


 
    /* ─────────────────────── FILE UPLOAD ─────────────────────── */
    if (FormControlName === 'FileUpload') {
      let rule = Yup.mixed();
 
      if (Validations.Required) {
        rule = rule.test(
          'required-file',
          `${Description} is required`,
          (v) => v && typeof v === 'object'
        );
      }
 
      if (Validations.AllowFiles?.Extension) {
        const allowed = Validations.AllowFiles.Extension.toLowerCase()
          .split(',')
          .map((e) => e.replace(/^\./, ''));
 
        rule = rule.test(
          'file-extension',
          `Only ${Validations.AllowFiles.Extension} files are allowed`,
          (v) => {
            if (!v || !v.name) return true; // empty is handled above
            const ext = v.name.split('.').pop().toLowerCase();
            return allowed.includes(ext);
          }
        );
      }
 
      shape[fieldName] = rule;
    }

  /* ─────────────────────── Attachment validations ─────────────────────── */
// if (FormControlName === "Attachment") {
//   let schema = Yup.mixed();

//   // ✅ Required check
//   if (Validations.Required) {
//     schema = schema.required("Attachment is required");
//   }

//   // ✅ File size check only for NON-images
//   if (Validations["Max size"]) {
//     const maxSize = Validations["Max size"] * 1024 * 1024; // MB → bytes

//     schema = schema.test(
//       "fileSize",
//       `File exceeds ${Validations["Max size"]} MB`,
//       (value) => {
//         if (!value) return true; // allow empty unless required
//         const files = Array.isArray(value) ? value : [value];

//         return files.every((file) => {
//           if (!file) return false;

//           // ✅ Identify images by MIME type or extension
//           const isImage =
//             file.type?.startsWith("image/") ||
//             /\.(jpg|jpeg|png|gif|webp)$/i.test(file.name || "");

//           // If it's an image → skip size validation
//           if (isImage) return true;

//           // Otherwise → enforce max size
//           return file.size <= maxSize;
//         });
//       }
//     );
//   }

//   // ✅ assign schema into shape
//   shape[FormControlName] = schema;
// }




   

 if (FormControlName === 'Dynamic Table') {
      /*
        We use `safeKey(Description)` as the top‐level key in our Yup object.
        E.g. if Description = "ANFD drying for 12 hrs at 80-95 C",
        then rawKey = "ANFD_drying_for_12_hrs_at_80-95_C".
      */
      const rawKey = safeKey(Description);
      const dynamicRowList = Properties?.RowList || [];
 
      /* Build a “shape” for each object in the array: */
      const rowShape = dynamicRowList.reduce((acc, row) => {
        // console.log("dynamicRowListrow",row)
        const name = row.FiledName;       // e.g. "Time" or "Temperature"
        const v = row.Validation || {};   // validation details from JSON
        const minLen = v.Minlength ?? 0;
        const maxLen = v.Maxlength ?? 100;
        const isRequired = !!v.Required;
        /*
          If this column is a time‐range, force HH:MM (24h) format.
          We ignore row.Validation.Regex here and enforce our own 24h pattern.
        */
        if (row.ControlType === 'Time Range') {
          const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;
 
          let rule = Yup.string();
 
          if (isRequired) {
            rule = rule.required(`${name} is required`);
          }
          rule = rule
            // .matches(
            //   timeRegex,
            //   `${name} must be in HH:MM (24‐hour) format`
            // )   temproraly command the line
            .min(minLen, `${name} is required`)
            .max(maxLen, `${name} must be at most ${maxLen} character(s)`);
 
          acc[name] = rule;
        }  else if (row.ControlType === "Dropdown") {
      // ✅ Allow object values instead of string
      let rule = Yup.mixed();
      if (isRequired) {
        rule = rule.test(
          "dropdown-required",
          `${name} is required`,
          (val) => val != null && val !== "" && typeof val === "object"
        );
      }
      acc[name] = rule;
    } else {
          /*
            For other columns (e.g., Temperature), use the provided regex
            (e.g. "^[0-9]+(\\.[0-9]+)?$" for decimals) if any.
          */
          let rule = Yup.string();
          if(!isRequired){
            return null;
          }
          if (isRequired) {
            rule = rule.required(`${name} is required`);
          }else if (v.Regex) {
            // JSON‐encoded patterns typically escape backslashes twice,
            // so new RegExp(v.Regex) compiles correctly.
            const regexPattern = new RegExp(v.Regex);
            rule = rule.matches(
              regexPattern,
              `Invalid input for ${name}`
            );
          }else if (v.Minlength != null) {
            rule = rule.min(
              v.Minlength,
              `${name} must be at least ${v.Minlength} character(s)`
            );
          }else if (v.Maxlength != null) {
            rule = rule.max(
              v.Maxlength,
              `${name} must be at most ${v.Maxlength} character(s)`
            );
          }
 
          acc[name] = rule;
        }
        return acc;
      }, {});
 
      /* The table itself is an array of those objects. */
      let tableRule = Yup.array().of(Yup.object().shape(rowShape));
 
      /* Enforce minimum rows if specified */
      if (Properties.Validation?.MinRows > 0) {
        tableRule = tableRule.min(
          Properties.Validation.MinRows,
          `${Description} must have at least ${Properties.Validation.MinRows} row(s)`
        );
      }
      /* Enforce maximum rows if specified */
      if (
        Properties.Validation?.MaxRows != null &&
        Properties.Validation.MaxRows !== Infinity
      ) {
        tableRule = tableRule.max(
          Properties.Validation.MaxRows,
          `${Description} can have at most ${Properties.Validation.MaxRows} row(s)`
        );
      }
 
      shape[rawKey] = tableRule;
    }
 
    /* ──────────────────── **FORM SECTION** ──────────────────── */
    if (FormControlName === 'Form section') {
      const sectionKey = safeKey(Description);
      shape[sectionKey] = generateValidationSchemaForFormSection(
        Properties.SubFormGroup
      );
    }
  });
 
  /* return ONE Yup schema covering everything */
  return Yup.object().shape(shape);
};
 
export default createValidationSchema;

//old snippet 
// import * as Yup from "yup";

// const createValidationSchema = (AddBtnObjValue) => {
//   return Yup.object(
//     AddBtnObjValue?.FormControls?.reduce((acc, control) => {
//       const { FormControlName, Properties } = control;
//       const { Description, Validations, Data } = Properties;
//       const fieldName = Description?.replace(/\s+/g, "_"); // Remove spaces to create a field name

//       // Convert string regex to a RegExp object
//       //let textPattern = Validations?.Regex? new RegExp(Validations?.Regex.replace(/^\/|\/$/g, '')) : null;

//       let textPattern =
//         Validations &&
//         typeof Validations.Regex === "string" &&
//         Validations.Regex.trim() !== ""
//           ? new RegExp(Validations.Regex.replace(/^\/|\/$/g, ""))
//           : null;

//       // Handle TextBox validation
//       if (FormControlName === "TextBox") {
//         let fieldValidation = Yup.string();

//         if (Validations) {
//           if (Validations.Required)
//             fieldValidation = fieldValidation.required(
//               `${Description} is required.`
//             );
//           if (Validations.Minlength)
//             fieldValidation = fieldValidation.min(
//               Validations.Minlength,
//               `${Description} must be at least ${Validations.Minlength} characters.`
//             );
//           if (Validations.Maxlength)
//             fieldValidation = fieldValidation.max(
//               Validations.Maxlength,
//               `${Description} cannot exceed ${Validations.Maxlength} characters.`
//             );
//           if (Validations?.Regex)
//             fieldValidation = fieldValidation.matches(
//               textPattern,
//               `${Description} Must start with a letter, and only letters, numbers, hyphens, and spaces are allowed.`
//             );
//         }

//         acc[fieldName] = fieldValidation;
//       }

//       // Handle Dropdown validation
//       if (FormControlName === "Dropdown") {
//         let fieldValidation = Yup.mixed();
//         // Check if dropdown is required
//         //       if (Validations && Validations.Required) {
//         //         fieldValidation = fieldValidation.required(`${Description} is required.`);
//         //       }
//         //       // Ensure the dropdown has at least one option
//         //       const options = Data?.[0]?.items || [];
//         //       if (options.length === 0) {
//         //         fieldValidation = fieldValidation.required(`${Description} must have at least one option.`);
//         //       }

//         //       // Accept only strings or numbers
//         // fieldValidation = fieldValidation.test(
//         //   "valid-dropdown-value",
//         //   `${Description} must be a valid selection.`,
//         //   (value) => typeof value === "string" || typeof value === "number"
//         // );

//         if (Validations && Validations.Required) {
//           fieldValidation = fieldValidation.test(
//             "required-dropdown",
//             `${Description} is required.`,
//             (value) => value !== null && value !== undefined && value !== ""
//           );
//         }

//         acc[fieldName] = fieldValidation;
//       }

     
//       if (FormControlName === "Multi Select Dropdown") {
//         let fieldValidation = Yup.array()
//           .of(
//             Yup.object().shape({
//               value: Yup.string().required("Value is required"),
//               label: Yup.string().required("Label is required"),
//             })
//           )
//           .min(1, `${Description} is required.`); // Ensure at least one selection is made

//         acc[fieldName] = fieldValidation;
//       }

//       // Handle Date/Time validation
//       if (FormControlName === "Date/time") {
//         let fieldValidation = Yup.date();

//         // Special validation for "End Datetime"
//         if (Description === "End Datetime") {
//           fieldValidation = fieldValidation.test(
//             "is-later",
//             "End Datetime must be later than Start Datetime.",
//             function (value) {
//               const { StartDatetime } = this.parent; // Access sibling field values
//               if (!StartDatetime || !value) return true; // Skip validation if either value is missing
//               return new Date(value) > new Date(StartDatetime); // Check if End is later than Start
//             }
//           );
//         }

//         acc[fieldName] = fieldValidation;
//       }
//       // // Handle Date validation
//       // if (FormControlName === "Date") {
//       //   alert("one")
//       //   let fieldValidation = Yup.date();
      
//       //   if (Validations?.Required) {
//       //     fieldValidation = fieldValidation.required(`${Description} is required.`);
//       //   }
      
//       //   acc[fieldName] = fieldValidation;
//       // }
      

//       // Handle FileUpload validation

//       if (FormControlName === "FileUpload") {
//         let fieldValidation = Yup.mixed();

//         if (Validations) {
//           if (Validations.Required) {
//             fieldValidation = fieldValidation.test(
//               "required-file",
//               `${Description} is required.`,
//               (value) => {
//                 return (
//                   value instanceof File || (value && typeof value === "object")
//                 );
//               }
//             );
//           }

//           if (Validations.AllowFiles && Validations.AllowFiles.Extension) {
//             // Ensure extensions don't have a leading dot
//             const allowedExtensions =
//               Validations.AllowFiles.Extension.toLowerCase()
//                 .split(",")
//                 .map((ext) => ext.replace(/^\./, "")); // Remove leading dot

//             fieldValidation = fieldValidation.test(
//               "file-extension",
//               `Only ${Validations.AllowFiles.Extension} files are allowed.`,
//               (value) => {
//                 if (!value || !(value instanceof File)) return true; // Skip validation if no file

//                 const fileExtension = value.name.split(".").pop().toLowerCase();

//                 // console.log("Uploaded File Name:", value.name);
//                 // console.log("Extracted File Extension:", fileExtension);
//                 // console.log("Processed Allowed Extensions:", allowedExtensions);

//                 return allowedExtensions.includes(fileExtension);
//               }
//             );
//           }
//         }

//         acc[fieldName] = fieldValidation;
//       }

//       return acc;
//     }, {})
//   );
// };

// export default createValidationSchema;



