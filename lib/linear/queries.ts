import type { LinearClient } from "@linear/sdk";
import type { LinearIssue, LinearUser } from "@/types/linear";

export async function getAssignedIssues(
  client: LinearClient,
  statusType?: "todo" | "review"
): Promise<LinearIssue[]> {
  try {
    const viewer = await client.viewer;
    
    // Récupérer toutes les issues non complétées
    const issues = await viewer.assignedIssues({
      filter: {
        state: {
          type: {
            neq: "completed",
          },
        },
      },
      first: 100,
    });

    // Résoudre toutes les issues avec leurs states
    const formattedIssuesResults = await Promise.all(
      issues.nodes.map(async (issue) => {
        const state = await issue.state;
        if (!state) {
          return null;
        }

        // Filtrer par nom de statut (todo = "Todo" ou "Backlog", review = "In Progress" ou "In Review")
        if (statusType === "todo") {
          const stateNameLower = state.name.toLowerCase();
          if (
            !stateNameLower.includes("todo") &&
            !stateNameLower.includes("backlog") &&
            state.type !== "unstarted"
          ) {
            return null;
          }
        } else if (statusType === "review") {
          const stateNameLower = state.name.toLowerCase();
          if (
            !stateNameLower.includes("review") &&
            !stateNameLower.includes("progress") &&
            state.type !== "started"
          ) {
            return null;
          }
        }

        return {
          id: issue.id,
          title: issue.title,
          description: issue.description || undefined,
          priority: issue.priority ?? 0,
          priorityLabel: issue.priorityLabel || undefined,
          estimate: issue.estimate ?? undefined,
          dueDate: issue.dueDate ? new Date(issue.dueDate).toISOString() : undefined,
          state: {
            id: state.id,
            name: state.name,
            type: state.type,
          },
          project: issue.project
            ? await issue.project.then((p) =>
                p
                  ? {
                      id: p.id,
                      name: p.name,
                    }
                  : undefined
              )
            : undefined,
          labels: issue.labels
            ? {
                nodes: (await issue.labels()).nodes.map((label) => ({
                  id: label.id,
                  name: label.name,
                  color: label.color,
                })),
              }
            : undefined,
          url: issue.url,
        };
      })
    );

    const formattedIssues = formattedIssuesResults.filter(
      (issue) => issue !== null
    ) as LinearIssue[];

    return formattedIssues;
  } catch (error) {
    console.error("Error fetching assigned issues:", error);
    throw error;
  }
}

export async function getCurrentUser(client: LinearClient): Promise<LinearUser> {
  try {
    const viewer = await client.viewer;
    return {
      id: viewer.id,
      name: viewer.name,
      email: viewer.email,
    };
  } catch (error) {
    console.error("Error fetching current user:", error);
    throw error;
  }
}

export async function createIssue(
  client: LinearClient,
  teamId: string,
  title: string,
  description?: string,
  projectId?: string,
  priority?: number
): Promise<LinearIssue> {
  try {
    // Utiliser la mutation GraphQL pour créer une issue
    const issuePayload: any = {
      teamId,
      title,
    };

    if (description) {
      issuePayload.description = description;
    }

    if (priority) {
      issuePayload.priority = priority;
    }

    if (projectId) {
      issuePayload.projectId = projectId;
    }

    // Le SDK Linear utilise createIssue avec un payload
    const issueResponse = await client.createIssue(issuePayload);
    
    // Récupérer l'issue créée
    const issue = await issueResponse.issue;
    
    if (!issue) {
      throw new Error("Erreur lors de la création de l'issue");
    }
    
    const state = await issue.state;

    if (!state) {
      throw new Error("Issue créée sans state");
    }

    const project = issue.project ? await issue.project : undefined;

    return {
      id: issue.id,
      title: issue.title,
      description: issue.description || undefined,
      priority: issue.priority ?? 0,
      priorityLabel: issue.priorityLabel || undefined,
      estimate: issue.estimate ?? undefined,
      dueDate: issue.dueDate ? new Date(issue.dueDate).toISOString() : undefined,
      state: {
        id: state.id,
        name: state.name,
        type: state.type,
      },
      project: project
        ? {
            id: project.id,
            name: project.name,
          }
        : undefined,
      labels: issue.labels
        ? {
            nodes: (await issue.labels()).nodes.map((label) => ({
              id: label.id,
              name: label.name,
              color: label.color,
            })),
          }
        : undefined,
      url: issue.url,
    };
  } catch (error) {
    console.error("Error creating issue:", error);
    throw error;
  }
}

export async function getTeams(client: LinearClient) {
  try {
    const viewer = await client.viewer;
    const teams = await viewer.teams();
    return teams.nodes.map((team) => ({
      id: team.id,
      name: team.name,
      key: team.key,
    }));
  } catch (error) {
    console.error("Error fetching teams:", error);
    throw error;
  }
}

export async function updateIssueState(
  client: LinearClient,
  issueId: string,
  stateId: string
): Promise<LinearIssue> {
  try {
    const issue = await client.issue(issueId);
    await issue.update({ stateId });

    const updatedIssue = await issue;
    const state = await updatedIssue.state;

    if (!state) {
      throw new Error("Issue mise à jour sans state");
    }

    const project = updatedIssue.project ? await updatedIssue.project : undefined;

    return {
      id: updatedIssue.id,
      title: updatedIssue.title,
      description: updatedIssue.description || undefined,
      priority: updatedIssue.priority ?? 0,
      priorityLabel: updatedIssue.priorityLabel || undefined,
      estimate: updatedIssue.estimate ?? undefined,
      dueDate: updatedIssue.dueDate ? new Date(updatedIssue.dueDate).toISOString() : undefined,
      state: {
        id: state.id,
        name: state.name,
        type: state.type,
      },
      project: project
        ? {
            id: project.id,
            name: project.name,
          }
        : undefined,
      labels: updatedIssue.labels
        ? {
            nodes: (await updatedIssue.labels()).nodes.map((label) => ({
              id: label.id,
              name: label.name,
              color: label.color,
            })),
          }
        : undefined,
      url: updatedIssue.url,
    };
  } catch (error) {
    console.error("Error updating issue state:", error);
    throw error;
  }
}

export async function getWorkflowStates(client: LinearClient, teamId?: string) {
  try {
    if (teamId) {
      const team = await client.team(teamId);
      const states = await team.states();
      return states.nodes.map((state) => ({
        id: state.id,
        name: state.name,
        type: state.type,
      }));
    }

    // Si pas de teamId, récupérer depuis le viewer
    const viewer = await client.viewer;
    const teams = await viewer.teams();
    
    if (teams.nodes.length === 0) {
      return [];
    }

    // Prendre la première équipe par défaut
    const firstTeam = teams.nodes[0];
    const states = await firstTeam.states();
    return states.nodes.map((state) => ({
      id: state.id,
      name: state.name,
      type: state.type,
    }));
  } catch (error) {
    console.error("Error fetching workflow states:", error);
    throw error;
  }
}

export async function getCompletedIssuesThisWeek(
  client: LinearClient
): Promise<LinearIssue[]> {
  try {
    const viewer = await client.viewer;
    
    // Récupérer toutes les issues complétées
    const issues = await viewer.assignedIssues({
      filter: {
        state: {
          type: {
            eq: "completed",
          },
        },
      },
      first: 100,
    });

    // Calculer le début de la semaine (lundi)
    const now = new Date();
    const dayOfWeek = now.getDay();
    const diff = now.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Ajuster pour lundi
    const startOfWeek = new Date(now);
    startOfWeek.setDate(diff);
    startOfWeek.setHours(0, 0, 0, 0);

    // Résoudre toutes les issues avec leurs states et filtrer par date
    const formattedIssuesResults = await Promise.all(
      issues.nodes.map(async (issue) => {
        const state = await issue.state;
        if (!state) {
          return null;
        }

        // Vérifier si l'issue a été complétée cette semaine
        // On utilise updatedAt comme approximation si completedAt n'est pas disponible
        const updatedAt = issue.updatedAt ? new Date(issue.updatedAt) : null;
        if (updatedAt && updatedAt < startOfWeek) {
          return null; // Issue complétée avant cette semaine
        }

        return {
          id: issue.id,
          title: issue.title,
          description: issue.description || undefined,
          priority: issue.priority ?? 0,
          priorityLabel: issue.priorityLabel || undefined,
          estimate: issue.estimate ?? undefined,
          dueDate: issue.dueDate ? new Date(issue.dueDate).toISOString() : undefined,
          state: {
            id: state.id,
            name: state.name,
            type: state.type,
          },
          project: issue.project
            ? await issue.project.then((p) =>
                p
                  ? {
                      id: p.id,
                      name: p.name,
                    }
                  : undefined
              )
            : undefined,
          labels: issue.labels
            ? {
                nodes: (await issue.labels()).nodes.map((label) => ({
                  id: label.id,
                  name: label.name,
                  color: label.color,
                })),
              }
            : undefined,
          url: issue.url,
        };
      })
    );

    const formattedIssues = formattedIssuesResults.filter(
      (issue) => issue !== null
    ) as LinearIssue[];

    return formattedIssues;
  } catch (error) {
    console.error("Error fetching completed issues:", error);
    throw error;
  }
}

