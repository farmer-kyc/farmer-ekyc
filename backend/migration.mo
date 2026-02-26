import Map "mo:core/Map";
import Principal "mo:core/Principal";

module {
  type AgentStatus = { #pending; #approved; #rejected };
  type ApplicationStatus = { #pending; #approved; #rejected };

  type OtpRecord = {
    code : Text;
    expiresAt : Int;
  };

  type Agent = {
    id : Text;
    name : Text;
    mobile : Text;
    email : Text;
    passwordHash : Text;
    status : AgentStatus;
  };

  type FarmerEKYCApplication = {
    acknowledgmentNumber : Text;
    agentId : Text;
    farmerName : Text;
    mobile : Text;
    address : Text;
    aadhaarNumber : Text;
    panNumber : Text;
    otherDetails : Text;
    documentReferences : [Text];
    status : ApplicationStatus;
    submittedAt : Int;
  };

  type UserProfile = {
    name : Text;
    role : Text;
    agentId : Text;
  };

  type ManagerSession = {
    token : Text;
    expiresAt : Int;
  };

  type OldActor = {
    agents : Map.Map<Text, Agent>;
    applications : Map.Map<Text, FarmerEKYCApplication>;
    userProfiles : Map.Map<Principal, UserProfile>;
    managerSession : ?ManagerSession;
    agentCounter : Nat;
    sessionValidityPeriod : Int;
    managerEmail : Text;
    otpCounter : Map.Map<Nat, Nat>;
    otpStore : Map.Map<Text, OtpRecord>;
    otpValidityPeriod : Int;
  };

  type NewActor = {
    agents : Map.Map<Text, Agent>;
    applications : Map.Map<Text, FarmerEKYCApplication>;
    userProfiles : Map.Map<Principal, UserProfile>;
    managerSession : ?ManagerSession;
    agentCounter : Nat;
    sessionValidityPeriod : Int;
    managerEmail : Text;
  };

  public func run(old : OldActor) : NewActor {
    {
      agents = old.agents;
      applications = old.applications;
      userProfiles = old.userProfiles;
      managerSession = old.managerSession;
      agentCounter = old.agentCounter;
      sessionValidityPeriod = old.sessionValidityPeriod;
      managerEmail = old.managerEmail;
    };
  };
};
