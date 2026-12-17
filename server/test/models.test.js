import test from "node:test";
import assert from "node:assert/strict";
import User from "../models/User.js";
import Issue from "../models/Issue.js";
import Comment from "../models/Comment.js";

const id = "507f1f77bcf86cd799439011";

test("user schema validates roles, email and required fields without selecting password", async () => {
  const validUser = new User({ name: "Dev", email: "dev@example.com", password: "longpassword", role: "Developer" });
  await validUser.validate();
  assert.equal(User.schema.path("password").options.select, false);

  const invalidUser = new User({ name: "Dev", email: "not-an-email", password: "short", role: "Owner" });
  await assert.rejects(invalidUser.validate(), (error) => {
    assert.ok(error.errors.email);
    assert.ok(error.errors.password);
    assert.ok(error.errors.role);
    return true;
  });
});

test("issue schema validates category, status, priority and user references", async () => {
  const issue = new Issue({ title: "Bug", description: "Details", category: "Bug", priority: "Critical", status: "Open", createdBy: id, assignedTo: id });
  await issue.validate();
  assert.equal(Issue.schema.path("createdBy").options.ref, "User");
  assert.equal(Issue.schema.path("assignedTo").options.ref, "User");

  const invalidIssue = new Issue({ title: "Bug", description: "Details", category: "Task", priority: "Urgent", status: "New", createdBy: id });
  await assert.rejects(invalidIssue.validate(), (error) => {
    assert.ok(error.errors.category);
    assert.ok(error.errors.priority);
    assert.ok(error.errors.status);
    return true;
  });
});

test("comment schema requires an issue, author and non-empty text", async () => {
  const comment = new Comment({ issue: id, author: id, text: "A note" });
  await comment.validate();
  assert.equal(Comment.schema.path("issue").options.ref, "Issue");
  assert.equal(Comment.schema.path("author").options.ref, "User");

  await assert.rejects(new Comment({ issue: id, author: id, text: "   " }).validate(), (error) => {
    assert.ok(error.errors.text);
    return true;
  });
});
