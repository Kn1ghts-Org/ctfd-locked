import { apiRequest, failureLabel } from "./case-api.js";

const urlRoot = window.init.urlRoot;
document.addEventListener("alpine:init", () => {
  Alpine.data("AgencyAttempt", () => ({
    checking: false,
    solved: Boolean(Alpine.store("challenge").data.solved_by_me),
    feedback: "",
    pending: null,
    needsRefresh: false,
    async refreshProgress() {
      this.feedback = "Checking team progress…";
      try {
        const rows = await apiRequest("challenges", { urlRoot });
        const challenge = rows.find((row) => row.id === this.id);
        if (!challenge) throw new Error("Challenge unavailable");
        this.challenges = rows;
        this.needsRefresh = false;
        this.solved = challenge.solved_by_me;
        if (this.solved) {
          this.pending = null;
          this.submission = "";
        }
        this.feedback = this.solved
          ? "Your team solved this challenge."
          : "No result confirmed. Submit again to retry this flag.";
      } catch {
        this.needsRefresh = true;
        this.feedback =
          "Progress unavailable. Check your connection and refresh progress.";
      }
    },
    async checkFlag() {
      const field = this.$refs.flag;
      if (this.checking || this.solved || field.disabled) return;
      field.focus({ preventScroll: true });
      if (this.needsRefresh) {
        this.checking = true;
        await this.refreshProgress();
        this.checking = false;
        return;
      }
      const submission = this.submission.trim();
      if (!submission) {
        this.feedback = "Enter a flag first.";
        return;
      }
      this.checking = true;
      this.feedback = "Checking evidence…";
      this.response = null;
      if (this.pending?.submission !== submission)
        this.pending = { submission, command_key: crypto.randomUUID() };
      try {
        const data = await apiRequest("challenges/attempt", {
          urlRoot,
          nonce: window.init.csrfNonce,
          body: { challenge_id: this.id, ...this.pending },
        });
        if (
          !["correct", "already_solved", "incorrect", "partial"].includes(
            data.status,
          )
        )
          throw new Error("Unknown attempt result");
        this.pending = null;
        this.feedback = "";
        this.solved = ["correct", "already_solved"].includes(data.status);
        if (this.solved) this.submission = "";
        else if (document.activeElement === field) field.select();
        this.response = { success: true, data };
        await this.renderSubmissionResponse();
      } catch (error) {
        if (this.response) {
          this.feedback = "Refresh the board to see the latest progress.";
        } else if (error.status >= 400 && error.status < 500) {
          this.pending = null;
          this.feedback = failureLabel(error);
        } else {
          await this.refreshProgress();
        }
      } finally {
        this.checking = false;
      }
    },
  }));
});
