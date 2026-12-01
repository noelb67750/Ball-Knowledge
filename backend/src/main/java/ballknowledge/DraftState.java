package ballknowledge;

import java.util.List;

/**
 * 
 * a draft record that the backend send to the front end
 * returned by GET /drafts/{draftCode} and converted to JSON by jackson 
 * @param draftCode unique code for each drafft
 * @param status current status of draft
 * @param numOfTeams num of teams
 * @param numOfRounds num of rounds 
 * @param startingBudget budget of each team
 * @param currentPick the overall pick that is currently being made
 * @param currentRound the round that is currently being drafted
 * @param totalPicks the total number of picks in the draft
 * @param currentTeam the team that is currently drafting
 * @param isDraftComplete whether the draft is complete or not
 * @param teams summary of every team 
 */
public record DraftState(
    String draftCode,
    String status, 
    int numOfTeams,
    int numOfRounds,
    double startingBudget,
    int currentPick,
    int currentRound,
    int totalPicks,
    String currentTeam,
    boolean isDraftComplete,
    List<Teaminfo> teams
) {
    /**
     * a summary of one team inside a snapshot
     *  @param name team name - "Team 1"
     *  @param budget the money the team has
     *  @param players players the team has drafted
     *  @param teamOVR overall tean rating 
     */

    public record Teaminfo(
        String name,
        double budget,
        DataFrame players,
        int teamOVR
    ) {}
}
