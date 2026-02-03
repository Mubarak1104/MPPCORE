import React from "react";
import { Button, ButtonToolbar, Row, Col } from "react-bootstrap";
const styleOfButton = {
  gap:" 16px",
  flexWrap: "nowrap"
}


const FormButton = ({ buttons, resetForm, handleSubmit,handleSubmitClick,closeModal,flexEnd}) => {  
//console.log("FormButton",JSON.stringify(buttons))
  if (!buttons?.length) return null;
  const uniqueButtons = buttons.reduce((acc, button) => {
    const desc = button?.Properties?.Description;
    if (!acc.some((b) => b?.Properties?.Description === desc)) {
      acc.push(button);
    }
    return acc;
  }, []);
//console.log("FormButton uniqueButtons",JSON.stringify(uniqueButtons))
  return (
    // <Row className={"col-md-4 offset-md-4" || uniqueButtons[0]?.Properties?.CSSStyles?.Offset } style={{ marginTop: "12px" }}>
      <Row className={flexEnd ? "": "col-md-4 offset-md-4" || uniqueButtons[0]?.Properties?.CSSStyles?.Offset }>
      {/* <ButtonToolbar style={styleOfButton}> */}
        <ButtonToolbar style={{ gap: "16px",...(flexEnd && {
      display: "flex",
      justifyContent: "flex-end",
      marginTop: "20px"
    }), }}>
        {uniqueButtons.map(({ Properties }) => {
          const { Description, Type } = Properties;
          const isCancel = Type === "Cancel";
          const isReject = Description?.toLowerCase() === "reject"; // ✅ check for reject
          return (
            <Button
              key={Type}
              // variant={isCancel ? "primary" : "success"}
              variant={isCancel ? "primary" : isReject ? "danger" : "success"} // ✅ red color for Reject
              type={isCancel ? "button" : "submit"}
              onClick={() =>{  if (isCancel) {
                  resetForm();
                  closeModal();
                } else {
                  handleSubmitClick(Description);
                  handleSubmit()
                }
              }} // Reset form on cancel click
            >
              {Description}
            </Button>
          );
        })}
      </ButtonToolbar>
      <br />
    </Row>
  );
};

export default FormButton;
