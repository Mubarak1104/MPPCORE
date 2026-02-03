import React, { useState,useEffect } from "react";
import { DateRange } from "react-date-range";
import { Row, Col, Form } from "react-bootstrap";
import { ErrorMessage } from "formik";
import "react-date-range/dist/styles.css"; // main css file
import "react-date-range/dist/theme/default.css"; // theme css file
import { enUS } from "react-date-range/dist/locale"; // Import a valid locale
import { height } from "@fortawesome/free-solid-svg-icons/faEllipsisV";

const DateRangePicker = ({
  fieldName,
  description,
  properties,
  values,
  setFieldValue,
  rowData,
  isReadOnly,
  requiredsymbol
}) => {
  
  const today = new Date(); 
  const minDate = properties.DisablePastDates ? today : undefined;
const maxDate = properties.DisableFutureDates ? today : undefined;
// console.log("API values",values);
// console.log("API values 1",values?.[fieldName]?.StartDate);
// console.log("API values 2",values?.[fieldName]?.EndDate);
  const parseDate = (dateStr = "") => {
    if (typeof dateStr !== "string" || !dateStr) return null;
    const [day, month, year] = dateStr.split("/").map(Number);
    return new Date(year, month - 1, day);
};


  // Get today's date
  const [selectionRange, setSelectionRange] = useState([
    {
      
      startDate: parseDate(values?.[fieldName]?.StartDate) || new Date(),
      endDate: parseDate(values?.[fieldName]?.EndDate) || new Date(),
      key: "selection",
    },
  ]);

  const [showCalendar, setShowCalendar] = useState(false);
  useEffect(() => {
    const currentValue = values?.[fieldName];
    if (
      !currentValue ||  
      !currentValue.StartDate ||
      !currentValue.EndDate
    ) {
      setShowCalendar(false);
    }
  }, [values?.[fieldName]]);

 useEffect(() => {
  setSelectionRange([
    {
      
      startDate: parseDate(values?.[fieldName]?.StartDate) || new Date(),
      // endDate: parseDate(values?.[fieldName]?.EndDate) || null,
      endDate: parseDate(values?.[fieldName]?.EndDate) || new Date(),
      key: "selection",
    },
  ])
  }, [values]); 

  // const handleSelect = (ranges) => {
  //   const { startDate, endDate } = ranges.selection;
  //  // setSelectionRange([{ startDate, endDate, key: "selection" }]);

  //   // Update Formik value
  //   //setFieldValue(fieldName, { "StartDate":startDate.toLocaleDateString("en-GB"), "EndDate":endDate.toLocaleDateString("en-GB") });
   
  //   if (!selectionRange[0].endDate || selectionRange[0].startDate.getTime() !== startDate.getTime()) {
  //     setSelectionRange([{ startDate, endDate: null, key: "selection" }]);
  //     setFieldValue(fieldName, { "StartDate":startDate.toLocaleDateString("en-GB"), "EndDate":null });
  //   }

  //   // When an end date is selected (startDate != endDate), update it and close calendar
  //   if (endDate && startDate.getTime() !== endDate.getTime()) {
  //     setSelectionRange([{ startDate, endDate, key: "selection" }]);
  //     setFieldValue(fieldName, { "StartDate":startDate.toLocaleDateString("en-GB"), "EndDate":endDate.toLocaleDateString("en-GB") });
  //     setTimeout(() => setShowCalendar(false), 300); // Close calendar smoothly
  //   }
  // };
  const handleSelect = (ranges) => {
    const { startDate, endDate } = ranges.selection;
    const today = new Date();
  
    // Case: user selects only startDate (start == end or end is null)
    if (!endDate || startDate.getTime() === endDate.getTime()) {
      setSelectionRange([{ startDate, endDate: today, key: "selection" }]);
      setFieldValue(fieldName, {
        StartDate: startDate.toLocaleDateString("en-GB"),
        EndDate: today.toLocaleDateString("en-GB"),
      });
    } else {
      // Both dates are selected, no issue
      setSelectionRange([{ startDate, endDate, key: "selection" }]);
      setFieldValue(fieldName, {
        StartDate: startDate.toLocaleDateString("en-GB"),
        EndDate: endDate.toLocaleDateString("en-GB"),
      });
    }

    // Only close if start and end are different and defined
    if (startDate && endDate && startDate.getTime() !== endDate.getTime()) {
      setTimeout(() => setShowCalendar(false), 200);
    }
  
    // DO NOT auto-close calendar or auto-submit the form here
    // setTimeout(() => setShowCalendar(false), 300); // REMOVE THIS
  };
  //console.log("API values s",selectionRange);
  return (
    <React.Fragment>
      <Form.Group as={Row} controlId={fieldName}>
        <Form.Label column sm="4" className={requiredsymbol}>
          {description}
        </Form.Label>
        <Col sm="7" style={{position:"relative",zIndex:0}}>
          {/* {isReadOnly && ( */}
            <div>
              {/* Input Box */}
               <Form.Control
                type="text"
                disabled={isReadOnly}
                value={
                  selectionRange[0].endDate
                    ? `${(selectionRange[0].startDate.toLocaleDateString("en-GB"))} - ${(selectionRange[0].endDate.toLocaleDateString("en-GB"))}`
                    : `${(selectionRange[0].startDate.toLocaleDateString("en-GB"))} - Select End Date`
                }
                onClick={() => (setShowCalendar(true))}
                placeholder="Select Date Range"
              />
              {showCalendar && (
                 <div style={{ position: "relative", zIndex: 1000,width: "100px", }}>
                  <DateRange
                    onChange={handleSelect}
                    ranges={selectionRange}
                    showSelectionPreview={true}
                    moveRangeOnFirstSelection={false} // Ensures proper selection behavior
                    months={2}
                    direction="horizontal"
                    preventSnapRefocus={true}
                    locale={enUS}
                    calendarFocus="backwards"
                    rangeColors={["#3d91ff"]} // Optional: Customize colors
                    className="custom-calendar"
                    // maxDate={today}// Disables all future dates
                    minDate={minDate} //  disables past dates if needed
                    maxDate={maxDate} //  disables future dates if neede
                  />
                 </div> 
             )} 
            </div>
          
          {/* )}
          {/* If it's readonly, just show the selected dates */}
          {/* {isReadOnly && (
            <div>
              {selectionRange[0].startDate && selectionRange[0].endDate
                ? `${selectionRange[0].startDate.toLocaleDateString()} - ${selectionRange[0].endDate.toLocaleDateString()}`
                : "No date selected"}
            </div>
          )}  */}
        </Col>
      </Form.Group>
      <Form.Control.Feedback type="invalid">
        <ErrorMessage name={fieldName} />
      </Form.Control.Feedback>
      <br />
    </React.Fragment>
  );
};

export default DateRangePicker;
