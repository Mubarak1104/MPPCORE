// Completely coming with navigation too

import React, { useState, useEffect } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { Button, Form, Row, Col, ButtonGroup } from "react-bootstrap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faReply } from "@fortawesome/free-solid-svg-icons";

import "./Style.css"
import { Flex } from "antd";


const fetchData = async (url, method, token, body = null) => {
  try {
    const response = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: body ? JSON.stringify(body) : null,
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching data:", error);
    return [];
  }
};

const SubFormFields = ({
  onSubmitComment,
  token,
  RoleId,
  CompanyInformationId,
  description,
  Tabs,
  SubFields,
  TicketId,
  CreatedBy,
  User,
  username  

}) => {
  const [activeTab, setActiveTab] = useState("Comments");
  const [comment, setComment] = useState("");
  const [commentsList, setCommentsList] = useState([]);
  const [historyList, setHistoryList] = useState([]);
  const [worklogList, setWorklogList] = useState([]);
  const [newLog, setNewLog] = useState({
  time: "",
  description: "",
  remainingTime: "",
  date: new Date().toISOString().split("T")[0]
  });
  const [showForm, setShowForm] = useState(false);
  const [tempTime, setTempTime] = useState(""); // for the mini input
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);

  const [replyIndex, setReplyIndex] = useState(null);
  const [rereplyIndex, setReReplyIndex] = useState(null);
  const [replyComment, setReplyComment] = useState("");


  useEffect(() => {
    const fetchAll = async () => {
      const [comments, history, worklog] = await Promise.all([
        fetchData(
          `${process.env.REACT_APP_WEB_API_URL}MPPCore/GetTicketDetailsById?TicketId=${TicketId}&CollectionName=Comments`
          , "GET",
          token
        ),
        fetchData(
          `${process.env.REACT_APP_WEB_API_URL}MPPCore/GetTicketDetailsById?TicketId=${TicketId}&CollectionName=History`
          , "GET",
          token
        ),
        fetchData(
          `${process.env.REACT_APP_WEB_API_URL}MPPCore/GetTicketDetailsById?TicketId=${TicketId}&CollectionName=Worklog`
          , "GET",
          token
        ),
      ]);
      setCommentsList((comments?.Activity?.Comments ?? []).sort((a, b) => new Date(b.UserInfo.Datetime) - new Date(a.UserInfo.Datetime)));
      setHistoryList((history?.Activity?.History ?? []).sort((a, b) => new Date(a.UserInfo.Datetime) - new Date(b.UserInfo.Datetime)));
      setWorklogList((worklog?.Activity?.Worklog ?? []).sort((a, b) => new Date(a.UserInfo.Datetime) - new Date(b.UserInfo.Datetime)));

    };

    fetchAll();
  }, [RoleId, CompanyInformationId, token, TicketId]);

  const handleCommentSubmit = async () => {
    if (!comment.trim()) return;

    const newComment = {
      UserInfo: {
          Username: CreatedBy.UserName,
          RoleId: CreatedBy.RoleId,
          Datetime: new Date().toISOString()
        },
      Comment: comment,
      TicketId,
      CompanyInformationId,
      IsActive: true,
    };

    await fetchData(
      `${process.env.REACT_APP_WEB_API_URL}MPPCore/InsertCollection?CollectionName=Comments`,
      "POST",
      token,
      newComment
    );

    // setCommentsList([...commentsList, newComment]);
    setCommentsList([newComment, ...commentsList]);
    setComment("");
    // onSubmitComment?.([...commentsList, newComment]);
    onSubmitComment?.([newComment, ...commentsList]);
  };

  const handleReplySubmit = async (commentIdx) => {
    const selectedComment = commentsList[commentIdx];
    if (!replyComment.trim()) return;

    const replyObject = { 
      UserInfo: {
        Username: CreatedBy.UserName,
        RoleId: CreatedBy.RoleId,
        Datetime: new Date().toISOString()
      },
      Comment: replyComment,
      TicketId: selectedComment.TicketId,
      CompanyInformationId,
      RoleId: CreatedBy.RoleId,
      IsActive: true
    };


    const updatedReplies = Array.isArray(selectedComment.Reply)
      ? [...selectedComment.Reply, replyObject]
      : [replyObject];

    const { _id, ...updatedComment } = {
      ...selectedComment,
      Reply: updatedReplies,
    };

    await fetchData(
      `${process.env.REACT_APP_WEB_API_URL}MPPCore/updateCollectionById/${selectedComment.Id || selectedComment._id}?CollectionName=Comments`,
      "PUT",
      token,
      updatedComment
    );

    const updatedList = [...commentsList];
    updatedList[commentIdx] = updatedComment;

    setCommentsList(updatedList);
    setReplyComment("");
    setReplyIndex(null);
  };

  const handleWorklogSubmit = async () => {
    setAttemptedSubmit(true); // 🔥 mark form as attempted

    const { time, description, remainingTime } = newLog;

    // validate
    if (!time || !description || !remainingTime) {
      return; // stop if validation fails
    }

    const newEntry = {
      UserInfo: {
        Username: CreatedBy.UserName,
        RoleId: CreatedBy.RoleId,
        Datetime: new Date().toISOString(),
      },
      time,
      description,
      remainingTime,
      TicketId,
      CompanyInformationId,
      IsActive: true,
    };

    await fetchData(
      `${process.env.REACT_APP_WEB_API_URL}MPPCore/InsertCollection?CollectionName=Worklog`,
      "POST",
      token,
      newEntry
    );

    setWorklogList([...worklogList, newEntry]);
    setNewLog({ time: "", description: "", remainingTime: "", date: new Date().toISOString().split("T")[0] });
    setShowForm(false);
    setAttemptedSubmit(false); // reset after success
  };

  const totalMinutes = worklogList.reduce((total, entry) => {
    const match = entry.time.match(/(\d+)([hm])/);
    if (!match) return total;
    const [_, value, unit] = match;
    return total + parseInt(value) * (unit === "h" ? 60 : 1);
  }, 0);

  const formatTotalTime = (mins) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m}m`;
  };

  return (
    <div style={{ marginTop: "20px", border: "1px solid #ddd", borderRadius: "10px", padding: "16px" }}>
      <h5><strong>{description}:</strong></h5>

      {/* Tabs  */}
      <ButtonGroup className="mb-3" style={{ display: "flex",justifyContent: "space-between",alignItems: "center",maxWidth: "320px"}}>
        {Tabs?.map((tab) => (
          <Button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={
            activeTab === tab
              ? { backgroundColor: "#bce5e5", border: "2px #5db9b9 solid" }
              : { backgroundColor: "transparent", border: "1px #a3a5a5ff solid"}
            }
            className={activeTab === tab ? "active-activity-btn" : "activity-btn"}
          >
            {tab}
          </Button>
        ))}
      </ButtonGroup>

      {/* Comments Tab */}
      {activeTab === "Comments" && (
        <>

          {/* New comment box */}
          <ReactQuill
            value={comment}
            onChange={setComment}
            placeholder="Write your comment..."
            className="comment-editor"
          />
          <div style={{ margin: "10px 0" }}>
            <Button variant="primary" onClick={handleCommentSubmit}>
              Submit
            </Button>
            &nbsp;
            <Button variant="secondary" onClick={() => setComment("")}>
              Cancel
            </Button>
          </div>
          
          {commentsList.map((cmt, idx) => (
            <div key={idx} >
              
              <div key={idx} style={{ display: "flex", marginBottom: "10px" }}>
                <div style={{ width: 40, height: 40, borderRadius: "50%", backgroundColor: "#e0f2ff", color: "#1976d2", fontWeight: "bold", display: "flex", alignItems: "center", justifyContent: "center", marginRight: "12px", fontSize: "16px" }}>
                  {cmt.UserInfo.Username?.charAt(0).toUpperCase() || "G"}
                </div>
                <div style={{width: "90%"}}>
                  <div style={{alignItems: "center", border: "1px solid #eee", borderRadius: "8px", padding: "5px 0px 0px 5px"}}>
                    <div style={{ fontWeight: "bold", fontSize: "0.9rem" }}>{cmt.UserInfo.Username || "Guest"}</div>
                    <div style={{ fontSize: "0.8rem", color: "#666" }}>{new Date(cmt.UserInfo.Datetime).toLocaleString(undefined, {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                      hour: "numeric",
                      minute: "numeric",
                    })}</div>
                    <div dangerouslySetInnerHTML={{ __html: cmt.Comment,marginBottom: "0px"  }} style={{ marginTop: "8px"}} />
                  </div>
                  {/* Reply button */}
                    <div >
                      <Button variant="link" 
                      // onClick={() => setReplyIndex(idx)}
                      onClick={() => {
                              setReReplyIndex(cmt.Reply?.length-1);
                              setReplyIndex(idx);
                            }}>
                        <FontAwesomeIcon icon={faReply} style={{ transform: "rotate(180deg)" }}/>
                      </Button>
                    </div>

                  {/* Conditional reply editor */}
                  {(!cmt.Reply || cmt.Reply.length === 0) && replyIndex === idx && (
                    <div>
                      <ReactQuill value={replyComment} onChange={setReplyComment} placeholder="Write your reply..." 
                        style={{marginTop: "10px",marginLeft: "16px"}} />
                      <div style={{ marginTop: "10px",marginLeft: "16px", marginBottom: "10px" }}>
                        <Button variant="primary" onClick={() => handleReplySubmit(idx)}>Submit Reply</Button>
                        &nbsp;
                        <Button variant="secondary" onClick={() => { setReplyComment(""); setReplyIndex(null); }}>Cancel</Button>
                      </div>
                    </div>
                  )}
                </div>
                
              </div>

              
              {/* Replies */}
              <div style={{marginLeft: "20px"}}>
              {Array.isArray(cmt.Reply) &&
                cmt.Reply.map((reply, rIdx) => (
                  <div key={rIdx} style={{ display: "flex", marginBottom: "10px" }}>
                    <div style={{ width: 40, height: 40, borderRadius: "50%", backgroundColor: "#e0f2ff", color: "#1976d2", fontWeight: "bold", display: "flex", alignItems: "center", justifyContent: "center", marginRight: "12px", fontSize: "16px" }}>
                      {reply.UserInfo.Username?.charAt(0).toUpperCase() || "G"}
                    </div>
                    <div style={{ width: "90%" }}>
                      <div style={{ alignItems: "center", border: "1px solid #eee", borderRadius: "8px", padding: "5px 0px 0px 5px" }}>
                        <div style={{ fontWeight: "bold", fontSize: "0.9rem" }}>{reply.UserInfo.Username || "Guest"}</div>
                        <div style={{ fontSize: "0.8rem", color: "#666" }}>{new Date(reply.UserInfo.Datetime).toLocaleString(undefined, {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                            hour: "numeric",
                            minute: "numeric",
                          })}</div>
                        <div dangerouslySetInnerHTML={{ __html: reply.Comment, marginBottom: "0px" }} style={{ marginTop: "8px" }} />
                      </div>
                      {/* Reply button */}
                      <div>
                        <Button variant="link" onClick={() => {
                              setReReplyIndex(cmt.Reply?.length-1);
                              setReplyIndex(idx);
                            }}
                        >
                          <FontAwesomeIcon icon={faReply} style={{ transform: "rotate(180deg)" }} />
                        </Button>
                      </div>

                      {/* Conditional reply editor */}
                      {replyIndex === idx && rereplyIndex === rIdx && (
                        <div >
                          <ReactQuill value={replyComment} onChange={setReplyComment} placeholder="Write your reply..."
                            style={{ marginTop: "10px", marginLeft: "16px" }} />
                          <div style={{ marginTop: "10px", marginLeft: "16px", marginBottom: "10px" }}>
                            <Button variant="primary" onClick={() => handleReplySubmit(idx)}>Submit Reply</Button>
                            &nbsp;
                            <Button variant="secondary" onClick={() => { setReplyComment(""); setReplyIndex(null); }}>Cancel</Button>
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                ))}
              </div>
              
            </div>
          ))}
        </>
      )}

      {/* History Tab */}
      {activeTab === "History" && (
        <div>
          {historyList.length === 0 ? (
            <p style={{ fontStyle: "italic", color: "#999" }}>No history available.</p>
          ) : (
            historyList.map((hist, index) =>{ 
              // const output = hist.comment ? hist.comment.replace(/<\s*p\s*>(.*?)<\s*\/\s*p\s*>/gi, '"$1"'):hist.action.replace(/<\s*p\s*>(.*?)<\s*\/\s*p\s*>/gi, '"$1"')
               const formattedOutput = hist.comment || hist.action;
              return(
              <div key={index} style={{ display: "flex", alignItems: "flex-start", border: "1px solid #eee", borderRadius: "8px", padding: "10px", marginBottom: "10px" }}>
                <div style={{ minWidth: 40, minHeight: 40, borderRadius: "50%", backgroundColor: "#e0f2ff", color: "#1976d2", fontWeight: "bold", display: "flex", alignItems: "center", justifyContent: "center", marginRight: "12px", fontSize: "16px" }}>
                  {hist.UserInfo.Username?.charAt(0).toUpperCase() || "G"}
                </div>
                <div>
                  <div style={{ fontWeight: "bold", fontSize: "0.9rem" }}>{hist.UserInfo.Username || "Guest"}</div>
                  <div style={{ fontSize: "0.8rem", color: "#666" }}>{new Date(hist.UserInfo.Datetime).toLocaleString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    hour: "numeric",
                    minute: "numeric",
                  })}</div>
                  {/* <div style={{ fontSize: "0.85rem", marginTop: "4px" }}>{cleanText}</div> */}
                  <div 
                    style={{ fontSize: "0.85rem", marginTop: "4px" }} 
                    dangerouslySetInnerHTML={{ __html: formattedOutput }}
                  />
                </div>
              </div>
            )})
          )}
        </div>
      )}

      {/* Worklogs Tab */}
      {activeTab === "Worklogs" && (
        <div>
          {/* Add Button + Logged Time Display */}
          {!showForm && (
            <div className="d-flex align-items-center gap-3 mb-4">
              <Button
                variant="outline-primary"
                size="sm"
                className="d-flex align-items-center gap-1"
                onClick={() => {
                  setNewLog({
                    time: tempTime,
                    description: "",
                    remainingTime: "",
                    date: new Date().toISOString().split("T")[0],
                  });
                  setShowForm(true);
                }}
              >
                <span style={{ fontSize: "1.2rem", lineHeight: 1 }}>+</span> Add
              </Button>
              <span style={{ color: "#333", fontSize: "14px" }}>
                <strong>{formatTotalTime(totalMinutes)}</strong> logged
              </span>
            </div>
          )}

          {/* Worklog Form */}
          {showForm && (
            <Form
              style={{
                background: "#fafafa",
                borderRadius: "8px",
                padding: "20px",
                border: "1px solid #ccc"
              }}
            >

              <Row className="mb-3">
                <Col>
                  <Form.Group>
                    <Form.Label>Time Spent</Form.Label>
                    <Form.Control
                      placeholder="e.g. 2h or 30m"
                      value={newLog.time}
                      onChange={(e) => setNewLog({ ...newLog, time: e.target.value })}
                      isInvalid={attemptedSubmit && newLog.time.trim() === ""}
                    />
                    <Form.Control.Feedback type="invalid" style={{ color: "red", marginTop: "4px", fontSize: "0.85rem" }}>
                      Time is required.
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>

                <Col>
                  <Form.Group>
                    <Form.Label>Remaining Time</Form.Label>
                    <Form.Control
                      placeholder="Remaining Time"
                      value={newLog.remainingTime}
                      onChange={(e) => setNewLog({ ...newLog, remainingTime: e.target.value })}
                      isInvalid={attemptedSubmit && newLog.remainingTime.trim() === ""}
                    />
                    <Form.Control.Feedback type="invalid" style={{ color: "red", marginTop: "4px", fontSize: "0.85rem" }}>
                      Remaining Time is required.
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
              </Row>

              <Form.Group className="mb-3">
                <Form.Label>Description</Form.Label>
                <ReactQuill
                  value={newLog.description}
                  onChange={(value) => setNewLog({ ...newLog, description: value })}
                />
                {attemptedSubmit && newLog.description.trim() === "" && (
                  <div style={{ color: "red", marginTop: "4px", fontSize: "0.85rem" }}>
                    Description is required.
                  </div>
                )}
              </Form.Group>
              <Col md={6}> {/* Smaller width */}
                <Form.Group className="mb-3">
                  <Form.Label>Date</Form.Label>
                  <Form.Control
                    type="date"
                    value={newLog.date}
                    onChange={(e) => setNewLog({ ...newLog, date: e.target.value })}
                  />
                </Form.Group>
              </Col>
              <div className="d-flex gap-2">
                <Button variant="primary" onClick={handleWorklogSubmit}>Submit</Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setShowForm(false);
                    setNewLog({ time: "", description: "", remainingTime: "", date: "" });
                    setTempTime("");
                    setAttemptedSubmit(false);
                  }}
                >
                  Cancel
                </Button>
              </div>
            </Form>
          )}

          <hr />

          {/* Worklog List */}
          {worklogList.map((log, idx) => (
            <div key={idx} style={{
              border: "1px solid #e0e0e0",
              borderRadius: "10px",
              padding: "12px",
              marginBottom: "12px",
              background: "#fff",
              display: "flex",
              alignItems: "flex-start",
              gap: "12px"
            }}>
              <div
                style={{
                  minWidth: "36px",
                  minHeight: "36px",
                  borderRadius: "50%",
                  background: "#e0f0ff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                  color: "#1976d2"
                }}
              >
                <>{log.UserInfo.Username?.[0]?.toUpperCase() || "G"}</>
              </div>
              <div style={{ flexGrow: 1 }}>
              <div style={{ fontWeight: "bold", fontSize: "0.9rem" }}>{log.UserInfo.Username || "Guest"}</div>
                <div style={{ fontSize: "12px", color: "#888" }}>
                  {new Date(log.UserInfo?.Datetime).toLocaleString(undefined, {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    hour: "numeric",
                    minute: "numeric",
                  })}
                </div>
                
                <div style={{ fontSize: "14px" , display: "flex", justifyContent: "space-between"}}>
                  <span dangerouslySetInnerHTML={{ __html: log.description }} />
                  <strong>{log.time}</strong>
                </div>
                
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SubFormFields;
