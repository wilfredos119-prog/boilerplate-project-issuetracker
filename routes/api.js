'use strict';

const crypto = require('crypto');

// Almacenamiento en memoria por proyecto
const issuesByProject = {};

function createId() {
  return crypto.randomBytes(12).toString('hex');
}

function toPublicIssue(issue) {
  return {
    _id: issue._id,
    issue_title: issue.issue_title,
    issue_text: issue.issue_text,
    created_by: issue.created_by,
    assigned_to: issue.assigned_to,
    status_text: issue.status_text,
    open: issue.open,
    created_on: issue.created_on,
    updated_on: issue.updated_on
  };
}

function parseQueryFilters(query) {
  const filters = {};
  for (const key of Object.keys(query)) {
    let value = query[key];
    if (key === 'open') {
      if (value === 'true') value = true;
      else if (value === 'false') value = false;
    }
    filters[key] = value;
  }
  return filters;
}

function matchesFilters(issue, filters) {
  return Object.keys(filters).every((key) => issue[key] === filters[key]);
}

module.exports = function (app) {

  app.route('/api/issues/:project')

    .get(function (req, res) {
      const project = req.params.project;
      const issues = issuesByProject[project] || [];
      const filters = parseQueryFilters(req.query);
      const result = issues
        .filter((issue) => matchesFilters(issue, filters))
        .map(toPublicIssue);
      return res.json(result);
    })

    .post(function (req, res) {
      const project = req.params.project;
      const { issue_title, issue_text, created_by } = req.body;

      if (!issue_title || !issue_text || !created_by) {
        return res.json({ error: 'required field(s) missing' });
      }

      const now = new Date();
      const issue = {
        _id: createId(),
        issue_title,
        issue_text,
        created_by,
        assigned_to: req.body.assigned_to || '',
        status_text: req.body.status_text || '',
        open: true,
        created_on: now,
        updated_on: now
      };

      if (!issuesByProject[project]) {
        issuesByProject[project] = [];
      }
      issuesByProject[project].push(issue);

      return res.json(toPublicIssue(issue));
    })

    .put(function (req, res) {
      const project = req.params.project;
      const { _id } = req.body;

      if (!_id) {
        return res.json({ error: 'missing _id' });
      }

      const updateFields = {};
      const allowed = ['issue_title', 'issue_text', 'created_by', 'assigned_to', 'status_text', 'open'];
      for (const field of allowed) {
        if (req.body[field] !== undefined && req.body[field] !== '') {
          let value = req.body[field];
          if (field === 'open') {
            if (value === 'true' || value === true) value = true;
            else if (value === 'false' || value === false) value = false;
          }
          updateFields[field] = value;
        }
      }

      if (Object.keys(updateFields).length === 0) {
        return res.json({ error: 'no update field(s) sent', _id });
      }

      const issues = issuesByProject[project] || [];
      const issue = issues.find((item) => item._id === _id);

      if (!issue) {
        return res.json({ error: 'could not update', _id });
      }

      Object.assign(issue, updateFields);
      issue.updated_on = new Date();

      return res.json({ result: 'successfully updated', _id });
    })

    .delete(function (req, res) {
      const project = req.params.project;
      const { _id } = req.body;

      if (!_id) {
        return res.json({ error: 'missing _id' });
      }

      const issues = issuesByProject[project] || [];
      const index = issues.findIndex((item) => item._id === _id);

      if (index === -1) {
        return res.json({ error: 'could not delete', _id });
      }

      issues.splice(index, 1);
      return res.json({ result: 'successfully deleted', _id });
    });

};
