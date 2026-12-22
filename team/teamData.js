// Mock organization + membership data for Team > User Management.
// TODO: replace with real API calls.
window.AXTeam = (function () {
  const ORG = { name: "Utah County Marriage Licenses", status: "Active", invitedBy: "—", joinCodes: 2, requests: 2 };

  const MEMBERS = [
    { id: "u1", first: "Olivia", last: "Rhye", email: "olivia.rhye@utahcounty.gov", perm: "Administrator", title: "Agency Administrator", role: "Owner", lastActive: "2026-11-19T09:12:00", status: "Active", you: true },
    { id: "u2", first: "Russ", last: "Rampton", email: "russ.rampton@utahcounty.gov", perm: "Manager", title: "Apostille Program Manager", role: "Member", lastActive: "2026-11-18T16:40:00", status: "Active" },
    { id: "u3", first: "Josef", last: "Gasimov", email: "josef.gasimov@utahcounty.gov", perm: "Standard", title: "Chief Deputy Clerk", role: "Member", lastActive: "2026-11-19T08:05:00", status: "Active" },
    { id: "u4", first: "Denitra", last: "Hawkins", email: "denitra.hawkins@utahcounty.gov", perm: "Standard", title: "Deputy Clerk", role: "Member", lastActive: "2026-11-18T11:22:00", status: "Active" },
    { id: "u5", first: "Maria", last: "Reyes", email: "maria.reyes@utahcounty.gov", perm: "Manager", title: "Marriage License Supervisor", role: "Member", lastActive: "2026-11-19T07:44:00", status: "Active" },
    { id: "u6", first: "Aaron", last: "Davidson", email: "aaron.davidson@utahcounty.gov", perm: "Administrator", title: "Utah County Clerk", role: "Member", lastActive: "2026-11-17T10:31:00", status: "Active" },
    { id: "u7", first: "Ruth-Ann", last: "Frisby", email: "ruthann.frisby@utahcounty.gov", perm: "Standard", title: "Marriage License Clerk", role: "Member", lastActive: null, status: "Pending" },
    { id: "u8", first: "Marcus", last: "Whitfield", email: "marcus.whitfield@utahcounty.gov", perm: "Viewer", title: "Deputy Clerk", role: "Member", lastActive: null, status: "Invite Expired" },
    { id: "u9", first: "Elaine", last: "Porter", email: "elaine.porter@utahcounty.gov", perm: "Standard", title: "Former Chief Deputy Clerk", role: "Member", lastActive: "2026-09-30T09:55:00", status: "Inactive" },
    { id: "u10", first: "Kevin", last: "Ashby", email: "kevin.ashby@utahcounty.gov", perm: "Standard", title: "Deputy Clerk", role: "Member", lastActive: "2026-11-14T13:18:00", status: "Active" },
    { id: "u11", first: "Lauren", last: "Mecham", email: "lauren.mecham@utahcounty.gov", perm: "Viewer", title: "Finance Analyst", role: "Member", lastActive: "2026-11-12T15:09:00", status: "Active" },
    { id: "u12", first: "Tyler", last: "Bowen", email: "tyler.bowen@utahcounty.gov", perm: "Viewer", title: "Records Auditor", role: "Member", lastActive: "2026-10-28T14:00:00", status: "Inactive" },
  ];

  const INVITES = [
    { id: "i1", email: "ruthann.frisby@utahcounty.gov", perm: "Standard", by: "Olivia Rhye", activity: "2026-11-18T09:30:00", status: "Pending" },
    { id: "i2", email: "marcus.whitfield@utahcounty.gov", perm: "Viewer", by: "Olivia Rhye", activity: "2026-10-14T12:02:00", status: "Invite Expired" },
    { id: "i3", email: "c.nielsen@utahcounty.gov", perm: "Manager", by: "Olivia Rhye", activity: "2026-11-19T08:15:00", status: "Pending" },
    { id: "i4", email: "j.harding@utahcounty.gov", perm: "Standard", by: "Russ Rampton", activity: "2026-11-12T16:47:00", status: "Pending" },
    { id: "i5", email: "s.oaks@utahcounty.gov", perm: "Standard", by: "Russ Rampton", activity: "2026-09-28T10:11:00", status: "Invite Expired" },
  ];

  const PERMS = ["Administrator", "Manager", "Standard", "Viewer"];
  const MAX_ADMIN_SEATS = 3;
  // Emails on these domains already belong to a different organization.
  const OTHER_ORG_DOMAINS = ["@slco.org", "@saltlakecounty.gov"];

  const PERM_SUMMARY = {
    Administrator: "Manage certificate orders, the apostille queue, signatures, users, and platform settings.",
    Manager: "Run the apostille queue and manage all users except Administrators.",
    Standard: "Process certificate orders and send apostilles from the queue.",
    Viewer: "Read-only access to orders, reports, and the audit log.",
  };

  function statusClass(s) {
    if (s === "Active" || s === "Accepted") return "issued";
    if (s === "Pending") return "pending";
    if (s === "Invite Expired" || s === "Revoked" || s === "Declined") return "cancelled";
    return "inactive";
  }
  function permClass(p) {
    if (p === "Administrator") return "perm-admin";
    if (p === "Manager") return "perm-manager";
    if (p === "Standard") return "perm-standard";
    return "perm-viewer";
  }
  function relTime(iso) {
    if (!iso) return "—";
    const then = Date.parse(iso);
    if (!then) return "—";
    const mins = Math.round((Date.now() - then) / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return mins + " min ago";
    const hrs = Math.round(mins / 60);
    if (hrs < 24) return hrs + (hrs === 1 ? " hour ago" : " hours ago");
    const days = Math.round(hrs / 24);
    if (days < 30) return days + (days === 1 ? " day ago" : " days ago");
    return new Date(then).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }

  // An Administrator seat is held by active/inactive admins and by pending admin
  // invitations. Revoked and expired invitations release their seat.
  function adminSeatsUsed(members, invites) {
    const held = members.filter((m) => m.perm === "Administrator" && m.status !== "Invite Expired" && m.status !== "Revoked" && m.status !== "Pending").length;
    const reserved = invites.filter((i) => i.perm === "Administrator" && i.status === "Pending").length;
    return held + reserved;
  }
  function seatLabel(left) {
    if (left <= 0) return "No seats available";
    return left + (left === 1 ? " seat left" : " seats left");
  }
  // Role-based access control matrix — the single source of truth for what
  // each permission level may do. UI and workflow logic both read from it.
  const CAPS = {
    viewUsers:        { Administrator: true, Manager: true,  Standard: false, Viewer: false },
    viewUserProfiles: { Administrator: true, Manager: true,  Standard: false, Viewer: false },
    editUsers:        { Administrator: true, Manager: true,  Standard: false, Viewer: false },
    inviteUsers:      { Administrator: true, Manager: true,  Standard: false, Viewer: false },
    revokeInvitation: { Administrator: true, Manager: true,  Standard: false, Viewer: false },
    resendInvitation: { Administrator: true, Manager: true,  Standard: false, Viewer: false },
    changeRoles:      { Administrator: true, Manager: false, Standard: false, Viewer: false },
    removeUser:       { Administrator: true, Manager: false, Standard: false, Viewer: false },
    deactivateUser:   { Administrator: true, Manager: false, Standard: false, Viewer: false },
    activateUser:     { Administrator: true, Manager: false, Standard: false, Viewer: false },
    viewSentInvites:  { Administrator: true, Manager: true,  Standard: false, Viewer: false },
    viewMyInvitation: { Administrator: false, Manager: false, Standard: true, Viewer: true },
    approveRequests:  { Administrator: true, Manager: true,  Standard: false, Viewer: false },
    viewMyTeam:       { Administrator: true, Manager: true,  Standard: true,  Viewer: true },
  };
  function can(role, cap) { return !!(CAPS[cap] && CAPS[cap][role]); }

  // Contact/preference details shown on the User Profile page.
  const PROFILES = {
    u1: { phone: "(801) 851-8109", address1: "100 E Center St", address2: "Suite 3100", city: "Provo", state: "Utah", zip: "84606", division: "Clerk/Auditor Administration", tz: "Mountain Time (MT)" },
    u2: { phone: "(801) 851-8112", address1: "100 E Center St", address2: "Suite 3100", city: "Provo", state: "Utah", zip: "84606", division: "Apostille Services", tz: "Mountain Time (MT)" },
  }
  const TIMEZONES = ["Eastern Time (ET)", "Central Time (CT)", "Mountain Time (MT)", "Pacific Time (PT)", "Alaska Time (AT)"];
  const GEO = window.AX_GEO || { "United States": [] };
  const COUNTRIES = ["United States", ...Object.keys(GEO).filter((n) => n !== "United States")];
  const US_STATES = GEO["United States"] || [];
  const statesFor = (country, cur) => {
    const list = GEO[country] || [];
    return list;
  };
  // Edits made in the Update Profile drawer are stored on the member record and
  // win over these defaults.
  function profileOf(m) {
    const d = PROFILES[m.id] || {};
    const pick = (k, fallback) => (m[k] != null && m[k] !== "" ? m[k] : (d[k] || fallback));
    return {
      phone: pick("phone", "(555) 219-4480"),
      address1: pick("address1", "214 Harrow Street"),
      address2: pick("address2", "Suite 400"),
      city: pick("city", "Austin"),
      state: pick("state", "Texas"),
      zip: pick("zip", "78701"),
      country: pick("country", "United States"),
      division: pick("division", "Apostille Services Unit"),
      tz: pick("tz", d.tz || "Eastern Time (ET)"),
      get address() {
        return [this.address1, this.address2, this.city + ", " + this.state + " " + this.zip].filter(Boolean).join(", ");
      },
    };
  }

  return { ORG, MEMBERS, INVITES, PERMS, PERM_SUMMARY, CAPS, can, profileOf, TIMEZONES, COUNTRIES, US_STATES, statesFor, MAX_ADMIN_SEATS, OTHER_ORG_DOMAINS, adminSeatsUsed, seatLabel, statusClass, permClass, relTime };
})();
