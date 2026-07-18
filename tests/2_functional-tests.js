const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function () {
  const project = 'apitest';
  let issueId;
  let issueId2;

  suite('POST /api/issues/{project}', function () {
    test('Create an issue with every field', function (done) {
      chai
        .request(server)
        .post(`/api/issues/${project}`)
        .send({
          issue_title: 'Title',
          issue_text: 'Text',
          created_by: 'Functional Test',
          assigned_to: 'Chai and Mocha',
          status_text: 'In QA'
        })
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.body.issue_title, 'Title');
          assert.equal(res.body.issue_text, 'Text');
          assert.equal(res.body.created_by, 'Functional Test');
          assert.equal(res.body.assigned_to, 'Chai and Mocha');
          assert.equal(res.body.status_text, 'In QA');
          assert.equal(res.body.open, true);
          assert.property(res.body, '_id');
          assert.property(res.body, 'created_on');
          assert.property(res.body, 'updated_on');
          issueId = res.body._id;
          done();
        });
    });

    test('Create an issue with only required fields', function (done) {
      chai
        .request(server)
        .post(`/api/issues/${project}`)
        .send({
          issue_title: 'Title 2',
          issue_text: 'Text 2',
          created_by: 'Functional Test 2'
        })
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.body.issue_title, 'Title 2');
          assert.equal(res.body.issue_text, 'Text 2');
          assert.equal(res.body.created_by, 'Functional Test 2');
          assert.equal(res.body.assigned_to, '');
          assert.equal(res.body.status_text, '');
          assert.equal(res.body.open, true);
          assert.property(res.body, '_id');
          issueId2 = res.body._id;
          done();
        });
    });

    test('Create an issue with missing required fields', function (done) {
      chai
        .request(server)
        .post(`/api/issues/${project}`)
        .send({
          issue_title: 'Title only'
        })
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.deepEqual(res.body, { error: 'required field(s) missing' });
          done();
        });
    });
  });

  suite('GET /api/issues/{project}', function () {
    test('View issues on a project', function (done) {
      chai
        .request(server)
        .get(`/api/issues/${project}`)
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.isArray(res.body);
          assert.isAtLeast(res.body.length, 2);
          done();
        });
    });

    test('View issues on a project with one filter', function (done) {
      chai
        .request(server)
        .get(`/api/issues/${project}`)
        .query({ created_by: 'Functional Test' })
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.isArray(res.body);
          res.body.forEach((issue) => {
            assert.equal(issue.created_by, 'Functional Test');
          });
          done();
        });
    });

    test('View issues on a project with multiple filters', function (done) {
      chai
        .request(server)
        .get(`/api/issues/${project}`)
        .query({
          created_by: 'Functional Test',
          assigned_to: 'Chai and Mocha'
        })
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.isArray(res.body);
          res.body.forEach((issue) => {
            assert.equal(issue.created_by, 'Functional Test');
            assert.equal(issue.assigned_to, 'Chai and Mocha');
          });
          done();
        });
    });
  });

  suite('PUT /api/issues/{project}', function () {
    test('Update one field on an issue', function (done) {
      chai
        .request(server)
        .put(`/api/issues/${project}`)
        .send({
          _id: issueId,
          issue_title: 'Updated Title'
        })
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.deepEqual(res.body, {
            result: 'successfully updated',
            _id: issueId
          });
          done();
        });
    });

    test('Update multiple fields on an issue', function (done) {
      chai
        .request(server)
        .put(`/api/issues/${project}`)
        .send({
          _id: issueId,
          issue_text: 'Updated text',
          status_text: 'Done'
        })
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.deepEqual(res.body, {
            result: 'successfully updated',
            _id: issueId
          });
          done();
        });
    });

    test('Update an issue with missing _id', function (done) {
      chai
        .request(server)
        .put(`/api/issues/${project}`)
        .send({
          issue_title: 'No id'
        })
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.deepEqual(res.body, { error: 'missing _id' });
          done();
        });
    });

    test('Update an issue with no fields to update', function (done) {
      chai
        .request(server)
        .put(`/api/issues/${project}`)
        .send({
          _id: issueId
        })
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.deepEqual(res.body, {
            error: 'no update field(s) sent',
            _id: issueId
          });
          done();
        });
    });

    test('Update an issue with an invalid _id', function (done) {
      chai
        .request(server)
        .put(`/api/issues/${project}`)
        .send({
          _id: 'invalidid123456789012',
          issue_title: 'Fail'
        })
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.deepEqual(res.body, {
            error: 'could not update',
            _id: 'invalidid123456789012'
          });
          done();
        });
    });
  });

  suite('DELETE /api/issues/{project}', function () {
    test('Delete an issue', function (done) {
      chai
        .request(server)
        .delete(`/api/issues/${project}`)
        .send({
          _id: issueId2
        })
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.deepEqual(res.body, {
            result: 'successfully deleted',
            _id: issueId2
          });
          done();
        });
    });

    test('Delete an issue with an invalid _id', function (done) {
      chai
        .request(server)
        .delete(`/api/issues/${project}`)
        .send({
          _id: 'invalidid123456789012'
        })
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.deepEqual(res.body, {
            error: 'could not delete',
            _id: 'invalidid123456789012'
          });
          done();
        });
    });

    test('Delete an issue with missing _id', function (done) {
      chai
        .request(server)
        .delete(`/api/issues/${project}`)
        .send({})
        .end(function (err, res) {
          assert.equal(res.status, 200);
          assert.deepEqual(res.body, { error: 'missing _id' });
          done();
        });
    });
  });
});
