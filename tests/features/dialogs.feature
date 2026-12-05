@dialogs
Feature: Dialogs
  A Bulma dialog (a modal) is hidden until the page's own script adds is-active to it. Bulma's
  documented script closes it on its background, its ×, the buttons of its card's foot and Escape.
  A test waits for that class and the style Bulma draws for it before it reads or clicks anything
  in the dialog.

  Background:
    Given I am on "/modal.html"

  @critical
  Scenario: A dialog opens with its button and closes with its close button
    When I open the "New note" dialog
    Then the "New note" dialog should be shown
    And the "New note" dialog should show "Write down what you saw today."
    When I close the "New note" dialog
    Then the "New note" dialog should not be shown
    And no dialog should be shown

  Scenario: A dialog opened by another step is waited for
    When I press "Write a note"
    Then the "New note" dialog should be shown
    When I press "Save note" in the "New note" dialog
    Then the "New note" dialog should not be shown

  Scenario: A dialog opened with a named button
    When I open the "New note" dialog with the "Write a note" button
    Then the "New note" dialog should be shown
    When I press "Cancel" in the "New note" dialog
    Then no dialog should be shown

  Scenario: Escape and a click outside close a dialog
    When I open the "New note" dialog
    And I press Escape in the "New note" dialog
    Then the "New note" dialog should not be shown
    When I open the "New note" dialog
    And I click outside the "New note" dialog
    Then the "New note" dialog should not be shown

  Scenario: An image dialog named by its aria-label closes with its close button
    When I open the "The station map" dialog
    Then the "The station map" dialog should show "the jetty"
    When I close the "The station map" dialog
    Then the "The station map" dialog should not be shown

  Scenario: A dialog the page keeps open on a click outside closes with its buttons
    When I open the "Close the gate?" dialog
    And I click outside the "Close the gate?" dialog
    Then the "Close the gate?" dialog should be shown
    When I press "Leave it open" in the "Close the gate?" dialog
    Then the "Close the gate?" dialog should not be shown
