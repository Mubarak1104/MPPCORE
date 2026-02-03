import React from "react";

/**
 * Props:
 * ─ description   – the text you want to show
 * ─ cssStyles     – matches the Properties.CSSStyles shape coming from the API
 *
 */
const LabelText = ({ description,CSSStyles, cssStyles = {} }) => {
    // console.log(cssStyles,"CSSStyles",CSSStyles);
    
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

  const wrapperClass = `${columnClass} ${offsetClass}`.trim();

  return (
    <div className={cssStyles?.Class || "col-md-3"}>
      <div className="form-group">
        <label className="control-label" style={labelStyle}>
          {description}
        </label>
      </div>
    </div>
  );
};

export default LabelText;
